"""
Standalone QLoRA SFT / DPO Training Runner for InterviewLM (Qwen3-8B / Qwen3-14B / Gemma / DeepSeek).
Executes ONLY when hardware pre-flight (CUDA GPU >= 16 GB VRAM + bitsandbytes) passes.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from interviewlm.config import settings
from interviewlm.datasets.manager import dataset_manager
from interviewlm.training.trainer import inspect_training_hardware


def run_training(
    *,
    job_id: str,
    base_model: str,
    lora_r: int,
    lora_alpha: int,
    lora_dropout: float,
    learning_rate: float,
    epochs: int,
    batch_size: int,
    grad_accum: int,
    max_seq_length: int,
    seed: int,
) -> int:
    hw = inspect_training_hardware()
    if not hw["eligible_for_qlora_8b"]:
        print("BLOCKED — Hardware pre-flight failed (refusing to fake training):", file=sys.stderr)
        for b in hw["blockers"]:
            print(f"  - {b}", file=sys.stderr)
        return 2

    jsonl_data = dataset_manager.export_hf_jsonl(only_approved=True, split="train")
    if not jsonl_data.strip():
        print("BLOCKED — No approved training samples available.", file=sys.stderr)
        return 3

    out_dir = settings.CHECKPOINT_DIR / job_id
    out_dir.mkdir(parents=True, exist_ok=True)
    train_file = out_dir / "train.jsonl"
    train_file.write_text(jsonl_data, encoding="utf-8")

    import torch  # type: ignore
    from datasets import load_dataset  # type: ignore
    from peft import LoraConfig, prepare_model_for_kbit_training  # type: ignore
    from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig, TrainingArguments  # type: ignore
    from trl import SFTTrainer  # type: ignore

    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_use_double_quant=True,
        bnb_4bit_compute_dtype=torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16,
    )
    tokenizer = AutoTokenizer.from_pretrained(base_model, trust_remote_code=True)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    model = AutoModelForCausalLM.from_pretrained(
        base_model,
        quantization_config=bnb_config,
        device_map="auto",
        trust_remote_code=True,
    )
    model = prepare_model_for_kbit_training(model)

    peft_config = LoraConfig(
        r=lora_r,
        lora_alpha=lora_alpha,
        lora_dropout=lora_dropout,
        bias="none",
        task_type="CAUSAL_LM",
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
    )
    dataset = load_dataset("json", data_files={"train": str(train_file)})["train"]

    args = TrainingArguments(
        output_dir=str(out_dir),
        num_train_epochs=epochs,
        per_device_train_batch_size=batch_size,
        gradient_accumulation_steps=grad_accum,
        learning_rate=learning_rate,
        lr_scheduler_type="cosine",
        warmup_ratio=0.05,
        bf16=torch.cuda.is_bf16_supported(),
        fp16=not torch.cuda.is_bf16_supported(),
        gradient_checkpointing=True,
        logging_steps=10,
        save_strategy="epoch",
        seed=seed,
        report_to="none",
    )

    trainer = SFTTrainer(
        model=model,
        args=args,
        train_dataset=dataset,
        peft_config=peft_config,
        processing_class=tokenizer,
    )
    train_result = trainer.train()
    trainer.save_model(str(out_dir / "adapter_final"))
    (out_dir / "train_metrics.json").write_text(
        json.dumps(train_result.metrics, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"Training completed. Adapter saved to {out_dir / 'adapter_final'}")
    return 0


def main() -> None:
    parser = argparse.ArgumentParser(description="InterviewLM QLoRA SFT Trainer")
    parser.add_argument("--job-id", default="manual_run")
    parser.add_argument("--base-model", default=settings.BASE_MODEL_ID)
    parser.add_argument("--lora-r", type=int, default=16)
    parser.add_argument("--lora-alpha", type=int, default=32)
    parser.add_argument("--lora-dropout", type=float, default=0.05)
    parser.add_argument("--learning-rate", type=float, default=2e-4)
    parser.add_argument("--epochs", type=int, default=3)
    parser.add_argument("--batch-size", type=int, default=2)
    parser.add_argument("--grad-accum", type=int, default=8)
    parser.add_argument("--max-seq-length", type=int, default=4096)
    parser.add_argument("--seed", type=int, default=42)
    a = parser.parse_args()
    raise SystemExit(
        run_training(
            job_id=a.job_id,
            base_model=a.base_model,
            lora_r=a.lora_r,
            lora_alpha=a.lora_alpha,
            lora_dropout=a.lora_dropout,
            learning_rate=a.learning_rate,
            epochs=a.epochs,
            batch_size=a.batch_size,
            grad_accum=a.grad_accum,
            max_seq_length=a.max_seq_length,
            seed=a.seed,
        )
    )


if __name__ == "__main__":
    main()
