"""Reject provable conflicts at calls to chart.scatter."""
from collections.abc import Callable

from mypy.nodes import ARG_STAR, ARG_STAR2
from mypy.plugin import FunctionContext, Plugin
from mypy.types import AnyType, Instance, NoneType, LiteralType, TupleType, Type, get_proper_type
from mypy.subtypes import is_subtype


def literal(t: Type | None) -> object:
    p = get_proper_type(t)
    if isinstance(p, Instance):
        p = p.last_known_value
    return p.value if isinstance(p, LiteralType) else None


def check(ctx: FunctionContext) -> Type:
    args = {
        name: group[0]
        for name, group, kinds in zip(ctx.callee_arg_names, ctx.arg_types, ctx.arg_kinds)
        if name and len(group) == 1 and kinds[0] not in (ARG_STAR, ARG_STAR2)
    }

    def supplied(name: str) -> bool:
        t = get_proper_type(args.get(name))
        return t is not None and not isinstance(t, AnyType) and not is_subtype(NoneType(), t)

    settings = ("line_colour", "line_style", "line_width", "dashes")
    style = get_proper_type(args.get("line_style"))
    if literal(args.get("connect_with_line")) is False and any(map(supplied, settings)):
        ctx.api.fail("line settings require a line", ctx.context)
    if supplied("dashes"):
        if isinstance(style, TupleType) or (
            isinstance(style, Instance) and style.type.fullname == "builtins.tuple"
        ):
            ctx.api.fail("two dash patterns", ctx.context)
        if literal(style) == "solid":
            ctx.api.fail("solid with dashes", ctx.context)
    return ctx.default_return_type


class Rules(Plugin):
    def get_function_hook(self, fullname: str) -> Callable[[FunctionContext], Type] | None:
        return check if fullname == "chart.scatter" else None


def plugin(version: str) -> type[Plugin]:
    return Rules
