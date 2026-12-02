"""Write selected face names into a STEP file for one build123d solid."""

import argparse
import os
from collections.abc import Iterable
from copy import deepcopy
from pathlib import Path
from tempfile import TemporaryDirectory

from build123d import Align, Box, Face, Shell, Solid
from OCP.BRepBuilderAPI import BRepBuilderAPI_Sewing
from OCP.IFSelect import IFSelect_ReturnStatus
from OCP.STEPCAFControl import STEPCAFControl_Writer
from OCP.STEPConstruct import STEPConstruct
from OCP.STEPControl import STEPControl_StepModelType
from OCP.StepShape import StepShape_AdvancedFace
from OCP.TCollection import TCollection_ExtendedString, TCollection_HAsciiString
from OCP.TDataStd import TDataStd_Name
from OCP.TDocStd import TDocStd_Document
from OCP.TopAbs import TopAbs_ShapeEnum
from OCP.TopoDS import TopoDS
from OCP.XCAFDoc import XCAFDoc_DocumentTool
from OCP.XSControl import XSControl_WorkSession


def sew_labeled_solid(faces: Iterable[Face]) -> tuple[Solid, list[tuple[Face, str]]]:
    """Sew a closed shell and resolve the labeled faces through sewing history."""
    source = list(faces)
    sewing = BRepBuilderAPI_Sewing()
    for face in source:
        sewing.Add(face.wrapped)
    sewing.Perform()

    sewed = sewing.SewedShape()
    if (
        sewed.IsNull()
        or sewed.ShapeType() != TopAbs_ShapeEnum.TopAbs_SHELL
        or sewing.NbFreeEdges()
    ):
        raise ValueError("Expected one closed sewn shell")
    body = Solid(Shell(TopoDS.Shell(sewed)))

    named_faces = []
    for face in source:
        if not face.label:
            continue
        shape = face.wrapped
        if sewing.IsModified(shape):
            shape = sewing.Modified(shape)
        if shape.IsNull() or shape.ShapeType() != TopAbs_ShapeEnum.TopAbs_FACE:
            raise ValueError(f"Sewing did not leave one face for {face.label!r}")
        named_faces.append((Face(TopoDS.Face(shape)), face.label))
    return body, named_faces


def export_face_labels(
    body: Solid,
    named_faces: Iterable[tuple[Face, str]],
    output: Path | str,
) -> None:
    """Write one valid millimeter solid and its selected names to a new path."""
    output = Path(output)
    if output.exists() or output.is_symlink():
        raise FileExistsError(f"Output path already exists: {output}")
    if not isinstance(body, Solid) or body.is_null or not body.is_valid:
        raise ValueError("Expected one valid build123d Solid")

    faces = body.faces()
    selected = []
    names = set()
    for face, name in named_faces:
        if (
            not name.strip() or not name.isascii() or not name.isprintable() or name in names
        ):
            raise ValueError("Provide distinct nonempty printable ASCII face names")
        matches = [item.wrapped for item in faces if item.wrapped.IsSame(face.wrapped)]
        if len(matches) != 1:
            raise ValueError(f"{name!r} must match one face of the final solid")
        if any(matches[0].IsSame(shape) for shape, _ in selected):
            raise ValueError("Provide at most one name per face")
        names.add(name)
        selected.append((matches[0], name))

    document = TDocStd_Document(TCollection_ExtendedString("XCAF"))
    XCAFDoc_DocumentTool.SetLengthUnit_s(document, 0.001)
    shape_tool = XCAFDoc_DocumentTool.ShapeTool_s(document.Main())
    body_label = shape_tool.AddShape(body.wrapped, False)
    if body.label:
        TDataStd_Name.Set_s(body_label, TCollection_ExtendedString(body.label))

    session = XSControl_WorkSession()
    writer = STEPCAFControl_Writer(session, False)
    writer.SetNameMode(True)
    if not writer.Transfer(document, STEPControl_StepModelType.STEPControl_AsIs):
        raise RuntimeError("Could not transfer the solid to STEP")

    finder = session.TransferWriter().FinderProcess()
    for shape, name in selected:
        entity = STEPConstruct.FindEntity_s(finder, shape)
        if not isinstance(entity, StepShape_AdvancedFace):
            raise RuntimeError(f"No ADVANCED_FACE bound to {name!r} in the STEP model")
        entity.SetName(TCollection_HAsciiString(name))

    with TemporaryDirectory(prefix=".step-export-", dir=output.parent) as directory:
        staged_path = Path(directory) / output.name
        if writer.Write(str(staged_path)) != IFSelect_ReturnStatus.IFSelect_RetDone:
            raise RuntimeError(f"Could not write STEP file at {output}")
        os.link(staged_path, output)


def example_faces() -> list[Face]:
    """Create independently copied faces for a small example block."""
    block = Box(7, 11, 13, align=(Align.MIN, Align.MIN, Align.MIN))
    faces = [deepcopy(face) for face in block.faces()]
    min(faces, key=lambda face: face.center().Z).label = "bottom datum"
    max(faces, key=lambda face: face.center().X).label = "right wall"
    return faces


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="name for the new STEP file")
    arguments = parser.parse_args()

    body, names = sew_labeled_solid(example_faces())
    body.label = "Example block"
    try:
        export_face_labels(body, names, arguments.output)
    except FileExistsError:
        parser.error("the output path already exists")
    print(f"Wrote {arguments.output}")


if __name__ == "__main__":
    main()
