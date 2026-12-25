import { CvDetailWindow, JdDetailWindow } from "../aiInterview/components/modals";

export function DocumentDetailOverlays({
  selectedCvDetail,
  selectedJdDetail,
  onCloseCv,
  onCloseJd,
}) {
  return (
    <>
      {selectedCvDetail ? (
        <div
          className="fixed inset-0 z-[120] grid place-items-center bg-slate-900/50 p-4"
          onClick={onCloseCv}
        >
          <CvDetailWindow selectedCv={selectedCvDetail} onClose={onCloseCv} />
        </div>
      ) : null}

      {selectedJdDetail ? (
        <div
          className="fixed inset-0 z-[120] grid place-items-center bg-slate-900/50 p-4"
          onClick={onCloseJd}
        >
          <JdDetailWindow selectedJd={selectedJdDetail} onClose={onCloseJd} />
        </div>
      ) : null}
    </>
  );
}
