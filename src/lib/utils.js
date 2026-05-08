class PriceHolder {
    constructor(pricemap) {
        if (typeof pricemap === 'string') {
            if (pricemap.length > 0) {
                this.pricemap = this._priceStrToList(pricemap);
            } else {
                this.pricemap = null;
            }
        } else {
            this.pricemap = pricemap;
        }
    }

    _priceStrToList(pstr) {
        const levels = [];
        for (const a of pstr.split(",")) {
            const parts = a.split(":");
            if (parts.length !== 2) continue;
            const [rngStr, costStr] = parts;
            const rngParts = rngStr.split("-");
            const st = parseInt(rngParts[0], 10);
            const en = rngParts[1] && rngParts[1].length > 0 ? parseInt(rngParts[1], 10) : null;
            levels.push([[st, en], parseFloat(costStr)]);
        }
        return levels;
    }

    getPrice(qty) {
        if (!this.pricemap) return -1;

        for (const [r, v] of this.pricemap) {
            if (qty >= r[0] && (r[1] === null || qty <= r[1])) {
                return qty * v;
            }
        }

        // Out of range
        return -1;
    }

    toString() {
        if (!this.pricemap) return "No Data";
        const out = [];
        for (const [[st, en], val] of this.pricemap) {
            const v2 = en === null ? "+" : ` - ${en}`;
            const valstr = val.toFixed(3).padStart(5, ' ');
            out.push(`${valstr}  |  ${st}${v2}`);
        }
        return "- " + out.join("\n- ");
    }
}

function valueToStr(value, unit = "") {
    // Round to the nearest third order of magnitude (1, 3, 6, ...)
    const mag = Math.floor(Math.log10(Math.abs(value)) / 3);
    const suffixes = "pnum kMG";
    const sufIndex = Math.floor(mag + 4);
    const suf = (sufIndex >= 0 && sufIndex < suffixes.length) ? suffixes[sufIndex] : "";
    
    let vstr = (value * Math.pow(10, -mag * 3)).toFixed(2);
    // Remove trailing zeros and dot
    vstr = vstr.replace(/\.?0+$/, '');
    if (vstr.endsWith('.')) vstr = vstr.slice(0, -1);
    
    return `${vstr}${suf !== ' ' ? suf : ''}${unit}`;
}

function find(segments, indicator) {
    for (const seg of segments) {
        if (seg.includes(indicator)) {
            return seg;
        }
    }
    return "";
}

function rvalToFloat(val) {
    const prefixMap = { "p": -12, "n": -9, "u": -6, "m": -3, "k": 3, "M": 6 };
    const tmp = val.replace("Ω", "");
    let i = 1;
    for (; i <= tmp.length; i++) {
        const sub = tmp.substring(0, i + 1);
        if (isNaN(parseFloat(sub))) {
            break;
        }
    }

    const fval = parseFloat(tmp.substring(0, i));
    if (i < tmp.length) {
        const char = tmp[i];
        const mval = prefixMap[char] || 0;
        return fval * Math.pow(10, mval);
    } else {
        return fval;
    }
}

class OrderedSet {
    constructor(values = null) {
        this.data = [];
        if (values !== null) {
            for (const v of values) {
                this.add(v);
            }
        }
    }

    get length() {
        return this.data.length;
    }

    has(value) {
        return this.data.includes(value);
    }

    [Symbol.iterator]() {
        return this.data[Symbol.iterator]();
    }

    add(value) {
        if (!this.data.includes(value)) {
            this.data.push(value);
        }
    }

    remove(value) {
        const index = this.data.indexOf(value);
        if (index !== -1) {
            this.data.splice(index, 1);
        }
    }

    replace(oldValue, newValue) {
        const index = this.data.indexOf(oldValue);
        if (index !== -1 && !this.data.includes(newValue)) {
            this.data[index] = newValue;
        }
    }

    toString() {
        return `[${this.data.join(', ')}]`;
    }
}

module.exports = {
    PriceHolder,
    valueToStr,
    find,
    rvalToFloat,
    OrderedSet
};
