import {FloatType, IntegerType, NamespaceType, NameType, NonNegativeFloatType, NonZeroIntegerType, OptionalFloatType, OptionalIntegerType,
    PositiveFloatType, SeedType, SignedIntegerType, validateText} from "./validation";


describe("validateText", () => {
    test("optional integers may be empty, otherwise they are positive integers up to the maximum", () => {
        expect(validateText("", OptionalIntegerType, 8)).toBe("");
        expect(validateText("4", OptionalIntegerType, 8)).toBe("");
        expect(validateText("0", OptionalIntegerType, 8)).toBe("Value must be a positive integer.");
        expect(validateText("9", OptionalIntegerType, 8)).toBe("Value must be at most 8.");
        expect(validateText("2.5", OptionalIntegerType, 8)).toBe("You need to enter an integer.");
    });

    test("namespaces may be empty, otherwise each level is a folder name", () => {
        for (const text of ["", " / ", "A", "A/B", "/A/B/", "2026/Small domains"]) {
            expect(validateText(text, NamespaceType)).toBe("");
        }

        for (const text of ["A//B", ".A", "A/.B", "A\\B", "A:B", "A/ /B"]) {
            expect(validateText(text, NamespaceType)).not.toBe("");
        }
    });

    test("optional floats may be empty, otherwise they are in [0, 1]", () => {
        expect(validateText("", OptionalFloatType)).toBe("");
        expect(validateText("  ", OptionalFloatType)).toBe("");
        expect(validateText("0.3", OptionalFloatType)).toBe("");
        expect(validateText("1.5", OptionalFloatType)).toBe("Value must be in range [0.0, 1.0]");
        expect(validateText("abc", OptionalFloatType)).toBe("You need to fill this field properly.");
    });

    test("integers must be whole, positive and within the maximum", () => {
        expect(validateText("3", IntegerType, 26)).toBe("");
        expect(validateText("27", IntegerType, 26)).toBe("Value must be at most 26.");
        expect(validateText("0", IntegerType)).toBe("Value must be a positive integer.");
        expect(validateText("-2", IntegerType)).toBe("Value must be a positive integer.");
        expect(validateText("2.5", IntegerType)).toBe("You need to enter an integer.");
        expect(validateText("5abc", IntegerType)).toBe("You need to fill this field properly.");
        expect(validateText("", IntegerType)).toBe("You need to fill this field.");
    });

    test("signed integers allow zero and negative seeds", () => {
        expect(validateText("0", SignedIntegerType)).toBe("");
        expect(validateText("-7", SignedIntegerType)).toBe("");
        expect(validateText("1.5", SignedIntegerType)).toBe("You need to enter an integer.");
    });

    test("nonzero integers allow negative numbers of workers", () => {
        expect(validateText("4", NonZeroIntegerType)).toBe("");
        expect(validateText("-3", NonZeroIntegerType)).toBe("");
        expect(validateText("0", NonZeroIntegerType)).toBe("Value must be a nonzero integer.");
        expect(validateText("-1.5", NonZeroIntegerType)).toBe("You need to enter an integer.");
    });

    test("floats must be plain numbers in [0, 1]", () => {
        expect(validateText("0.25", FloatType)).toBe("");
        expect(validateText("1", FloatType)).toBe("");
        expect(validateText("1.5", FloatType)).toBe("Value must be in range [0.0, 1.0]");
        expect(validateText("0.5abc", FloatType)).toBe("You need to fill this field properly.");
    });

    test("non-negative and positive floats have no upper bound", () => {
        expect(validateText("1.49618", NonNegativeFloatType)).toBe("");
        expect(validateText("0", NonNegativeFloatType)).toBe("");
        expect(validateText("-0.1", NonNegativeFloatType)).toBe("Value must be non-negative.");
        expect(validateText("2.5", PositiveFloatType)).toBe("");
        expect(validateText("0", PositiveFloatType)).toBe("Value must be positive.");
        expect(validateText("x", PositiveFloatType)).toBe("You need to fill this field properly.");
    });

    test("seeds are optional non-negative 32-bit integers", () => {
        expect(validateText("", SeedType)).toBe("");
        expect(validateText("0", SeedType)).toBe("");
        expect(validateText("4294967295", SeedType)).toBe("");
        expect(validateText("4294967296", SeedType)).toBe("Value must be at most 4294967295.");
        expect(validateText("-1", SeedType)).toBe("Value must be a non-negative integer.");
        expect(validateText("1.5", SeedType)).toBe("Value must be a non-negative integer.");
    });

    test("names reject characters that are not portable folder names", () => {
        expect(validateText("Holiday 2", NameType)).toBe("");
        expect(validateText("a/b", NameType)).not.toBe("");
        expect(validateText("..", NameType)).not.toBe("");
        expect(validateText("   ", NameType)).toBe("You need to fill this field.");
    });
});
