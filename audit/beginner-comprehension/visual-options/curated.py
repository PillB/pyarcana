"""Executable examples and three teaching representations per reviewed anchor."""

import subprocess
import sys


CASES = {
    "S02/B4/P2": {
        "goal": "Distinguir un literal de texto de un número aunque se vean iguales al imprimirlos.",
        "headers": ["Literal", "Tipo que observa Python"],
        "matrix": [["34", "int"], ["150.5", "float"], ['"Quispe"', "str"], ["True", "bool"], ["None", "NoneType"]],
        "code": 'for value in (34, 150.5, "Quispe", True, None):\n    print(repr(value), type(value).__name__)\nprint(repr(42), repr("42"), 42 == "42")',
        "expected": "34 int\n150.5 float\n'Quispe' str\nTrue bool\nNone NoneType\n42 '42' False",
        "question": 'Si 42 y "42" se ven iguales con print, ¿qué revela repr y qué devuelve ==?',
        "answer": 'repr muestra las comillas en el texto. La comparación devuelve False.',
    },
    "S02/B14/P3": {
        "goal": "Predecir qué cambia al modificar una lista que tiene un alias y una copia superficial.",
        "headers": ["Asignación con a = [[1]]", "Relación entre objetos"],
        "matrix": [["b = a", "a y b → lista exterior 1 → lista interior [1]"], ["c = a.copy()", "c → lista exterior 2 → la misma lista interior [1]"]],
        "code": 'a = [[1]]\nb = a\nc = a.copy()\nprint(a is b, a is c, a[0] is c[0])\nb.append([2])\nprint(a, c)\nc[0].append(3)\nprint(a, c)',
        "expected": "True False True\n[[1], [2]] [[1]]\n[[1, 3], [2]] [[1, 3]]",
        "question": "Después de c = a.copy(), ¿un append en c[0] aparece al mirar a[0]?",
        "answer": "Sí. Cambia la lista interior compartida, aunque las listas exteriores son distintas.",
    },
    "S03/B1/P1": {
        "goal": "Conservar la diferencia entre cero informado y un dato ausente.",
        "headers": ["Origen", "Codificación inicial → corregida", "bool(corregida)", "Acción"],
        "matrix": [["Declaró cero", "0 → 0", "False", "Conservar"], ["Sin respuesta", "0 → None", "False", "Pedir el dato"]],
        "code": 'for value in (0, None, 5):\n    if value is None:\n        status = "pedir dato"\n    elif value == 0:\n        status = "conservar cero"\n    else:\n        status = "conservar monto"\n    print(repr(value), bool(value), status)',
        "expected": "0 False conservar cero\nNone False pedir dato\n5 True conservar monto",
        "question": "¿Qué registro válido perderías si descartaras todos los valores que dan False con bool?",
        "answer": "El registro que declara cero. Para detectar ausencia en este ejemplo, compara con is None.",
    },
    "S15/B1/P3": {
        "goal": "Reconocer cuándo se infiere texto y declarar el formato y el tipo de esta columna.",
        "headers": ["Lectura del CSV con separador ;", "Tipo", "Resultado en el ejemplo"],
        "matrix": [["Sin indicar decimal", "object", "Los montos '12,50' y '3,25' siguen como texto"], ["decimal=',' y dtype float64", "float64", "En esta prueba 12.5 + 3.25 = 15.75"]],
        "code": 'from io import StringIO\nimport pandas as pd\nraw = "id;monto\\nA;12,50\\nB;3,25\\n"\nimplicit = pd.read_csv(StringIO(raw), sep=";")\nexplicit = pd.read_csv(StringIO(raw), sep=";", decimal=",", dtype={"monto": "float64"})\nprint(implicit["monto"].dtype, implicit["monto"].tolist())\nprint(explicit["monto"].dtype, explicit["monto"].sum())',
        "expected": "object ['12,50', '3,25']\nfloat64 15.75",
        "environment": "pandas 2.2.3",
        "question": "Si llegó un archivo con coma decimal y separador punto y coma, ¿basta con que read_csv termine sin error?",
        "answer": "Verifica el tipo y un total conocido. Este ejemplo usa float64 para mostrar la inferencia. El contrato de producción también debe tratar los datos faltantes, el rango y la precisión monetaria.",
    },
}


def verify_examples():
    for anchor, case in CASES.items():
        guard = ""
        if case.get("environment") == "pandas 2.2.3":
            guard = (
                'import pandas\n'
                'if pandas.__version__ != "2.2.3":\n'
                '    raise RuntimeError(f"Se requiere pandas 2.2.3, encontrado {pandas.__version__}")\n'
            )
        try:
            result = subprocess.run(
                [sys.executable, "-c", guard + case["code"]],
                capture_output=True, text=True, timeout=20, check=False,
            )
        except subprocess.TimeoutExpired as error:
            raise RuntimeError(f"{anchor} example exceeded the 20-second runtime limit") from error
        actual = result.stdout.rstrip("\n")
        if result.returncode or actual != case["expected"]:
            raise RuntimeError(
                f"{anchor} runtime verification failed (exit {result.returncode})\n"
                f"expected: {case['expected']!r}\nactual: {actual!r}\nstderr: {result.stderr}"
            )
        print(f"PASS {anchor} observed Python output")
