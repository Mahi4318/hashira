const fs = require('fs');

// Function to convert a value from a given base to a BigInt decimal
function toBigInt(value, base) {
    const digits = '0123456789abcdefghijklmnopqrstuvwxyz';
    let result = 0n;
    for (let i = 0; i < value.length; i++) {
        const digit = digits.indexOf(value[i].toLowerCase());
        if (digit === -1 || digit >= base) {
            throw new Error(`Invalid digit for base ${base}: ${value[i]}`);
        }
        result = result * BigInt(base) + BigInt(digit);
    }
    return result;
}

// Greatest Common Divisor function for BigInts
function gcd(a, b) {
    return b === 0n ? a : gcd(b, a % b);
}

// Function to solve for the secret 'c'
function solve(inputFile) {
    const data = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
    const { k } = data.keys;

    const points = Object.keys(data)
        .filter(key => key !== 'keys')
        .map(key => ({
            x: BigInt(key),
            y: toBigInt(data[key].value, parseInt(data[key].base, 10))
        }))
        .sort((a, b) => (a.x > b.x) ? 1 : -1)
        .slice(0, k);

    let c_num = 0n;
    let c_den = 1n;

    for (let i = 0; i < k; i++) {
        let num = points[i].y;
        let den = 1n;

        for (let j = 0; j < k; j++) {
            if (i !== j) {
                num *= -points[j].x;
                den *= (points[i].x - points[j].x);
            }
        }

        if (c_den === 0n) { // Initialize if it's the first iteration
            c_num = num;
            c_den = den;
        } else {
            c_num = c_num * den + num * c_den;
            c_den = c_den * den;
        }

        const commonDivisor = gcd(c_num, c_den);
        c_num /= commonDivisor;
        c_den /= commonDivisor;
    }

    if (c_den < 0n) {
        c_num = -c_num;
        c_den = -c_den;
    }

    if (c_den !== 1n) {
        // This should ideally not happen with integer results if the math is correct
        console.log(`Warning: Non-integer result for ${inputFile}. Fraction is ${c_num}/${c_den}`);
    }

    return c_num;
}

// --- Main Execution ---
try {
    const secret1 = solve('mytestCase1.json');
    console.log(`Test Case 1 Output: ${secret1}`);

    const secret2 = solve('mytestCase2.json');
    console.log(`Test Case 2 Output: ${secret2}`);
} catch (error) {
    console.error("An error occurred:", error.message);
}
