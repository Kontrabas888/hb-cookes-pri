import React from "react";

const LEFT_DIGITS = [
  "0001101", "0011001", "0010011", "0111101", "0100011",
  "0110001", "0101111", "0111011", "0110111", "0001011",
];

export function isValidUpcA(value) {
  if (!/^[0-9]{12}$/.test(value)) return false;

  const sum = Array.from(value).reduce(
    (total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 3 : 1),
    0
  );
  return sum % 10 === 0;
}

export function encodeUpcA(value) {
  const left = Array.from(value.slice(0, 6), digit => LEFT_DIGITS[digit]).join("");
  const right = Array.from(value.slice(6), digit =>
    LEFT_DIGITS[digit].replace(/[01]/g, bit => bit === "0" ? "1" : "0")
  ).join("");
  return `101${left}01010${right}101`;
}

export default function UpcA({ value, sizePercent = 90, heightMM }) {
  const modules = encodeUpcA(value);

  return (
    <svg
      className="hb-label-upc"
      width={`${37.29 * sizePercent / 100}mm`}
      height={`${heightMM || 26.07 * sizePercent / 100}mm`}
      preserveAspectRatio="none"
      viewBox="0 0 113 79"
      role="img"
      aria-label={`UPC-A ${value}`}
    >
      <rect width="113" height="79" fill="white" />
      <path
        fill="black"
        d={Array.from(modules, (bit, index) => {
          if (bit === "0") return "";
          // Guard bars and the outside digits extend five modules below the regular bars.
          const extended = index < 10 || (index >= 45 && index < 50) || index >= 85;
          return `M${index + 9} 0h1v${extended ? 74.25 : 69.25}h-1z`;
        }).join(" ")}
      />
      <g fill="black" fontFamily="monospace" textAnchor="middle">
        <text x="4.5" y="78" fontSize="8">{value[0]}</text>
        <text x="36.5" y="78" fontSize="9" textLength="32" lengthAdjust="spacing">{value.slice(1, 6)}</text>
        <text x="76.5" y="78" fontSize="9" textLength="32" lengthAdjust="spacing">{value.slice(6, 11)}</text>
        <text x="108.5" y="78" fontSize="8">{value[11]}</text>
      </g>
    </svg>
  );
}
