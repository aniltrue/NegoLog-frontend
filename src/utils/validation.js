export const FloatType = "FloatType";
export const OptionalFloatType = "OptionalFloatType";
export const OptionalIntegerType = "OptionalIntegerType";
export const IntegerType = "IntegerType";
export const SignedIntegerType = "SignedIntegerType";
export const NonZeroIntegerType = "NonZeroIntegerType";
export const StringType = "StringType";
export const NameType = "NameType";
export const OptionalNameType = "OptionalNameType";
export const NamespaceType = "NamespaceType";
export const NonNegativeFloatType = "NonNegativeFloatType";
export const PositiveFloatType = "PositiveFloatType";
export const SeedType = "SeedType";

export const MinValue = "MinValue";
export const MaxValue = "MaxValue";

// Issues and values are lettered A-Z by the server.
export const MAX_ITEMS = 26;

const INTEGER_PATTERN = /^\d+$/;
const SIGNED_INTEGER_PATTERN = /^[+-]?\d+$/;
const FLOAT_PATTERN = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;
const MAX_SEED = 2 ** 32 - 1;
const ILLEGAL_NAME_PATTERN = /[/\\\0<>:"|?*]/;

const MIN_ERROR = "Min. value must be lower";
const MAX_ERROR = "Max. value must be greater";


const validateInteger = (val, max) => {
    if (!INTEGER_PATTERN.test(val)) {
        if (SIGNED_INTEGER_PATTERN.test(val)) {
            return "Value must be a positive integer.";
        }

        return FLOAT_PATTERN.test(val) ? "You need to enter an integer." : "You need to fill this field properly.";
    }

    const value = parseInt(val, 10);

    if (value <= 0) {
        return "Value must be a positive integer.";
    }

    if (max !== null && value > max) {
        return "Value must be at most " + max + ".";
    }

    return "";
};


// Return an error message for the text, or "" when it is valid for the type.
export const validateText = (text, valueType, max = null) => {
    const val = text.trim();

    if (valueType === StringType) {
        return "";
    }

    // An empty seed means a random one.
    if (valueType === SeedType) {
        if (val === '') {
            return "";
        }

        if (!INTEGER_PATTERN.test(val)) {
            return SIGNED_INTEGER_PATTERN.test(val) || FLOAT_PATTERN.test(val) ?
                "Value must be a non-negative integer." : "You need to fill this field properly.";
        }

        return parseInt(val, 10) <= MAX_SEED ? "" : "Value must be at most " + MAX_SEED + ".";
    }

    // An empty optional value means None.
    if (valueType === OptionalFloatType) {
        return val === '' ? "" : validateText(val, FloatType, max);
    }

    // An empty optional name means no name (e.g., no prefix).
    if (valueType === OptionalNameType) {
        return val === '' ? "" : validateText(val, NameType, max);
    }

    // An empty namespace means no namespace; each level of "A/B" must be a folder name.
    if (valueType === NamespaceType) {
        const levels = val.replace(/^\/+|\/+$/g, "").split("/").map((level) => level.trim());

        return val.replace(/\//g, "") === "" || levels.every((level) => level !== "" && !level.startsWith(".") &&
            !ILLEGAL_NAME_PATTERN.test(level)) ? "" :
            "Each level of the namespace must be a nonempty name, which cannot start with '.' or contain \\ < > : \" | ? *";
    }

    // An empty optional integer means the default (e.g., of the server settings).
    if (valueType === OptionalIntegerType) {
        return val === '' ? "" : validateInteger(val, max);
    }

    if (val === '') {
        return "You need to fill this field.";
    }

    switch (valueType) {
        case NameType:
            if (val === "." || val === ".." || ILLEGAL_NAME_PATTERN.test(val)) {
                return "The name cannot be '.', '..' or contain / \\ < > : \" | ? *";
            }

            return "";
        case FloatType: {
            if (!FLOAT_PATTERN.test(val)) {
                return "You need to fill this field properly.";
            }

            const value = Number(val);

            return Number.isFinite(value) && value >= 0 && value <= 1 ? "" : "Value must be in range [0.0, 1.0]";
        }
        case NonNegativeFloatType:
        case PositiveFloatType: {
            if (!FLOAT_PATTERN.test(val)) {
                return "You need to fill this field properly.";
            }

            const value = Number(val);

            if (valueType === PositiveFloatType) {
                return Number.isFinite(value) && value > 0 ? "" : "Value must be positive.";
            }

            return Number.isFinite(value) && value >= 0 ? "" : "Value must be non-negative.";
        }
        case SignedIntegerType:
            if (SIGNED_INTEGER_PATTERN.test(val)) {
                return "";
            }

            return FLOAT_PATTERN.test(val) ? "You need to enter an integer." : "You need to fill this field properly.";
        case NonZeroIntegerType:
            if (SIGNED_INTEGER_PATTERN.test(val)) {
                return parseInt(val, 10) === 0 ? "Value must be a nonzero integer." : "";
            }

            return FLOAT_PATTERN.test(val) ? "You need to enter an integer." : "You need to fill this field properly.";
        case IntegerType:
            return validateInteger(val, max);
        default:
            return "";
    }
};


const checkForType = (e, setValue, checkList, setCheckList, name, valueType, max = null) => {
    const text = e.target.value.toString();

    setValue(text);

    const message = validateText(text, valueType, max);

    setCheckList({...checkList, [name]: message});

    return message === "";
};


export const checkForMinMaxType = (e, value, setValue, checkList, setCheckList, name, minMaxType, valueType = FloatType, max = null) => {
    const text = e.target.value.toString();
    const isMin = minMaxType === MinValue;
    const otherType = isMin ? MaxValue : MinValue;

    setValue(isMin ? [text, value[1]] : [value[0], text]);

    const newCheckList = {...checkList, [name + minMaxType]: validateText(text, valueType, max)};

    if (newCheckList[name + minMaxType] === "") {
        const other = isMin ? value[1] : value[0];
        const otherValid = other !== null && other !== undefined && validateText(String(other), valueType, max) === "";

        if (otherValid) {
            const low = Number(isMin ? text : other);
            const high = Number(isMin ? other : text);

            if (low > high) {
                newCheckList[name + minMaxType] = isMin ? MIN_ERROR : MAX_ERROR;
            } else if ([MIN_ERROR, MAX_ERROR].includes(newCheckList[name + otherType])) {
                newCheckList[name + otherType] = "";
            }
        }
    }

    setCheckList(newCheckList);

    return newCheckList[name + minMaxType] === "";
};


export default checkForType;
