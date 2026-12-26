import base64
import json
from datetime import datetime, timedelta, timezone

import jwt
from authlib.jose.errors import ExpiredTokenError
from configuration.logger.config import log
from configuration.settings import configuration
from core.common.jwt_token import decode_jwt_token
from core.common.rsa_keys import load_pem_from_env
from core.exception_handler.custom_exception import ExceptionValueError
from core.messages import CustomMessageCode
from cryptography.hazmat.primitives import serialization


class KeyManager:
    def __init__(self):
        self.manifest = configuration.RSA_KEY_MANIFEST
        self.private_keys = {}
        self.public_keys = {}
        self._load_all_keys()

    def _load_manifest(self, path):
        with open(path) as f:
            return json.load(f)

    def _load_all_keys(self):
        private_key_pem = load_pem_from_env(
            raw_value=configuration.JWT_RSA_PRIVATE_KEY,
            base64_value=configuration.JWT_RSA_PRIVATE_KEY_B64,
        )
        public_key_pem = load_pem_from_env(
            raw_value=configuration.JWT_RSA_PUBLIC_KEY,
            base64_value=configuration.JWT_RSA_PUBLIC_KEY_B64,
        )
        if private_key_pem or public_key_pem:
            if not private_key_pem or not public_key_pem:
                raise RuntimeError(
                    "Both JWT_RSA_PRIVATE_KEY and JWT_RSA_PUBLIC_KEY must be configured together."
                )
            kid = configuration.JWT_RSA_KEY_ID or self.manifest["current_kid"]
            self.private_keys[kid] = serialization.load_pem_private_key(
                private_key_pem, password=None
            )
            self.public_keys[kid] = serialization.load_pem_public_key(public_key_pem)
            return

        for kid, key_info in self.manifest["keys"].items():
            if key_info["status"] == "active":
                with open(key_info["private_path"], "rb") as f:
                    self.private_keys[kid] = serialization.load_pem_private_key(
                        f.read(), password=None
                    )
                with open(key_info["public_path"], "rb") as f:
                    self.public_keys[kid] = serialization.load_pem_public_key(f.read())

    def get_payload_access_token(self, access_token: str):
        last_error = None
        for key in self.public_keys.values():
            try:
                payload = decode_jwt_token(
                    token=access_token,
                    jwt_public_key=key,
                    jwt_algorithm=configuration.JWT_ALGORITHM,
                )
                if not payload:
                    continue

                return payload
            except ExpiredTokenError:
                raise
            except Exception as e:
                last_error = e
                continue

        log.error(f"Failed to verify access token: {last_error}")
        raise ExceptionValueError(
            message=CustomMessageCode.TOKEN_SIGNATURE_VERIFICATION_FAILED.title,
            message_code=CustomMessageCode.TOKEN_SIGNATURE_VERIFICATION_FAILED.code,
        )

    def get_current_signing_key(self):
        current_kid = configuration.JWT_RSA_KEY_ID or self.manifest["current_kid"]
        if current_kid not in self.private_keys:
            log.error(f"Current KID {current_kid} not found in private keys.")
            raise ExceptionValueError(
                message=CustomMessageCode.TOKEN_SIGNATURE_VERIFICATION_FAILED.title,
                message_code=CustomMessageCode.TOKEN_SIGNATURE_VERIFICATION_FAILED.code,
            )
        return self.private_keys[current_kid], current_kid

    def get_all_active_public_jwks(self):
        jwks = []
        for kid, public_key in self.public_keys.items():
            public_numbers = public_key.public_numbers()
            jwks.append(
                {
                    "kty": "RSA",
                    "use": "sig",
                    "kid": kid,
                    "alg": "RS256",
                    "n": self._int_to_base64url(public_numbers.n),
                    "e": self._int_to_base64url(public_numbers.e),
                }
            )
        return {"keys": jwks}

    def _int_to_base64url(self, n):
        num_bytes = n.to_bytes((n.bit_length() + 7) // 8, "big")
        return base64.urlsafe_b64encode(num_bytes).rstrip(b"=").decode("ascii")

    def create_access_token(self, payload_data: dict, expires_delta: timedelta) -> str:
        """Sign and generate an internal access token."""
        private_key, kid = self.get_current_signing_key()
        expire = datetime.now(timezone.utc) + expires_delta

        to_encode = payload_data.copy()
        to_encode.update({"exp": expire})

        # Create a JWT token signed by the current RSA private key.
        encoded_jwt = jwt.encode(
            to_encode,
            private_key,
            algorithm=configuration.JWT_ALGORITHM,
            headers={"kid": kid},
        )
        return encoded_jwt
