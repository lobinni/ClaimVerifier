"""Minimal stand-in for the GenVM ``genlayer`` package.

The contract itself is written against the real SDK. This module exists so
that the deterministic half of the contract — input validation, markup
stripping, evidence building, aggregation and the consensus key — can be
executed by ordinary CPython in CI, with the web and the model replaced by
fixtures.

It deliberately does not emulate consensus. ``run_nondet_unsafe`` runs the
leader function once, hands the result to the validator function, and raises
when the validator refuses it, which is exactly the property the tests need.
"""

from __future__ import annotations

import copy
import typing

__all__ = [
    "Address",
    "DynArray",
    "TreeMap",
    "allow_storage",
    "gl",
    "u256",
]


class TreeMap(dict):
    """Persistent key/value map."""


class DynArray(list):
    """Persistent append-only list."""


def u256(value: int = 0) -> int:
    return int(value)


Address = str


def allow_storage(cls):
    return cls


class ConsensusRejected(RuntimeError):
    """Raised when the validator function refuses the leader result."""


class _Return:
    """Wraps a leader result the way the VM does before validation."""

    __slots__ = ("calldata",)

    def __init__(self, calldata):
        self.calldata = calldata


class _UserError(Exception):
    """Raised by contract code for a caller-correctable mistake."""


class _PublicNamespace:
    @staticmethod
    def write(fn):
        fn.__gl_visibility__ = "write"
        return fn

    @staticmethod
    def view(fn):
        fn.__gl_visibility__ = "view"
        return fn

    @staticmethod
    def payable(fn):
        fn.__gl_visibility__ = "payable"
        return fn


class _Response:
    def __init__(self, body: bytes, status_code: int = 200):
        self.body = body
        self.status_code = status_code


class _WebNamespace:
    """Overridable by tests through ``monkeypatch.setattr``."""

    pages: typing.Dict[str, _Response] = {}

    @classmethod
    def get(cls, url: str, headers: typing.Optional[dict] = None) -> _Response:
        if url not in cls.pages:
            raise ConnectionError("fixture page not registered: " + url)
        return cls.pages[url]

    @classmethod
    def render(cls, url: str, mode: str = "text", **kwargs) -> str:
        response = cls.get(url)
        return response.body.decode("utf-8", "replace")

    @classmethod
    def request(cls, url: str, **kwargs) -> str:
        return cls.get(url).body.decode("utf-8", "replace")


class _NondetNamespace:
    web = _WebNamespace()

    # Replaced by tests; the default refuses to answer, which makes an
    # accidental unmocked model call fail loudly instead of silently passing.
    prompt_handler: typing.Optional[typing.Callable[[str], str]] = None

    @classmethod
    def exec_prompt(cls, prompt: str, response_format: typing.Optional[str] = None) -> str:
        if cls.prompt_handler is None:
            raise RuntimeError("no prompt fixture installed for this test")
        return cls.prompt_handler(prompt)


class _StorageNamespace:
    @staticmethod
    def copy_to_memory(value):
        return copy.deepcopy(value)

    @staticmethod
    def inmem_allocate(cls_, *args, **kwargs):
        return cls_(*args, **kwargs)


class _EqNamespace:
    @staticmethod
    def strict_eq(fn):
        return fn()


class _VmNamespace:
    UserError = _UserError
    Return = _Return
    Rejected = ConsensusRejected
    ConsensusRejected = ConsensusRejected

    @staticmethod
    def run_nondet_unsafe(leader_fn, validator_fn):
        leader_value = leader_fn()
        wrapped = leader_value if isinstance(leader_value, _Return) else _Return(leader_value)
        if validator_fn(wrapped) is not True:
            raise ConsensusRejected("validator refused the leader result")
        return wrapped.calldata


class _MessageNamespace:
    sender_address: str = "0x0000000000000000000000000000000000000001"
    value: int = 0


class _Contract:
    """Base class. Real instances are created by the VM, tests use ``cls()``."""


class _GlNamespace:
    Contract = _Contract
    message = _MessageNamespace()
    nondet = _NondetNamespace()
    public = _PublicNamespace()
    storage = _StorageNamespace()
    eq_principle = _EqNamespace()
    vm = _VmNamespace()


gl = _GlNamespace()


def set_sender(address: str) -> None:
    """Test helper: choose the address the next call appears to come from."""
    _MessageNamespace.sender_address = address


def reset_web_fixtures() -> None:
    """Test helper: drop every registered page."""
    _WebNamespace.pages = {}


def register_page(url: str, html: str, status_code: int = 200) -> None:
    """Test helper: publish a page the contract may fetch."""
    _WebNamespace.pages[url] = _Response(html.encode("utf-8"), status_code)


def set_prompt_handler(handler: typing.Optional[typing.Callable[[str], str]]) -> None:
    """Test helper: install the stand-in for the language model."""
    _NondetNamespace.prompt_handler = handler
