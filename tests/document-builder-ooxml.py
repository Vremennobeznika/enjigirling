"""Independent ZIP/XML/Decimal check; no Office GUI or legal attestation."""
import io
import json
import pathlib
import subprocess
import tempfile
import zipfile
import xml.etree.ElementTree as ET
from decimal import Decimal, ROUND_HALF_UP

ROOT = pathlib.Path(__file__).resolve().parents[1]
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
S = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
FIXTURE = r"""
const fs=require("node:fs"),path=require("node:path"),api=require("./document-builder-core.js"),xlsx=require("./estimate-xlsx.js");
const out=process.argv[1];
const d={customer:"ООО Тест",executor:"ООО Монтаж",subject:"Монтаж СКУД\nПрокладка кабеля",amount:"304,52 руб.",tax:"без НДС",payment:"После согласования",period:"5 дней",date:"01.01.2020"};
const doc=api.docx("offer",d);
const sheet=xlsx(["Объект"],[{name:"Монтаж СКУД",unit:"шт.",qty:[3],rate:100.50}],1);
fs.writeFileSync(path.join(out,"offer.docx"),doc);fs.writeFileSync(path.join(out,"estimate.xlsx"),sheet);
fs.writeFileSync(path.join(out,"package.zip"),api.zip({"КП.docx":doc,"Смета.xlsx":sheet}));
"""
def checked_zip(source):
    archive = zipfile.ZipFile(source)
    assert archive.testzip() is None
    assert len(archive.namelist()) == len(set(archive.namelist()))
    for name in archive.namelist():
        assert not name.startswith("/") and ".." not in name.split("/")
        if name.endswith((".xml", ".rels")):
            ET.fromstring(archive.read(name))
    return archive
with tempfile.TemporaryDirectory() as name:
    subprocess.run(["node","-e",FIXTURE,name],cwd=ROOT,check=True)
    p=pathlib.Path(name)
    with checked_zip(p/"offer.docx") as doc:
        tree=ET.fromstring(doc.read("word/document.xml"))
        text="\n".join(n.text or "" for n in tree.iter(W+"t"))
        assert "ПРОЕКТ — НЕ УТВЕРЖДЕНО" in text
        assert "Не является проектной или рабочей документацией" in text
        assert "ООО Монтаж" in text and "Монтаж СКУД" in text and "304,52 руб." in text
        assert tree.find(".//"+W+"sectPr/"+W+"titlePg") is not None
        assert ET.fromstring(doc.read("word/header1.xml")).find(".//"+W+"fldSimple") is not None
        assert tree.find(".//"+W+"pgMar").get(W+"gutter")=="0"
    with checked_zip(p/"estimate.xlsx") as x:
        tree=ET.fromstring(x.read("xl/worksheets/sheet1.xml"))
        assert "КОММЕРЧЕСКИЙ РАСЧЁТ — НЕ НОРМАТИВНАЯ СМЕТА" in "".join(n.text or "" for n in tree.iter(S+"t"))
        cells={c.get("r"):c for c in tree.iter(S+"c")}
        values=[Decimal(c.find(S+"v").text) for c in cells.values() if c.find(S+"f") is not None]
        subtotal=Decimal("3")*Decimal("100.50")
        extra=(subtotal*Decimal("0.01")).quantize(Decimal("0.01"),rounding=ROUND_HALF_UP)
        # 301.50 + 3.02 = 304.52; test actual workbook against independent Decimal arithmetic.
        assert subtotal in values and extra in values and subtotal+extra in values, values
        assert tree.find(".//"+S+"pane").get("state")=="frozen"
    with checked_zip(p/"package.zip") as package:
        assert set(package.namelist())=={"КП.docx","Смета.xlsx"}
        assert package.read("КП.docx")== (p/"offer.docx").read_bytes()
        assert package.read("Смета.xlsx")== (p/"estimate.xlsx").read_bytes()
print("PASS: independent ZIP CRC, XML parsing, DOCX relationships, Cyrillic, worksheet formulas/cached values and package identity")
