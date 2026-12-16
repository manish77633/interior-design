"use client";

import { useState } from "react";
import { Input } from "./ui";

const defaultCities = [
  "Jaipur", "Delhi", "Noida", "Greater Noida", "Gurugram", "Ghaziabad", "Faridabad",
];
const areaRanges = [
  "Up to 100 sq ft", "101–250 sq ft", "251–500 sq ft",
  "501–1,000 sq ft", "Over 1,000 sq ft",
  "Up to 10 m²", "11–25 m²", "26–50 m²", "51–100 m²", "Over 100 m²",
  "Not sure yet",
];

function EnquiryChoice({
  id, name, label, placeholder, options, customLabel, maxLength, required,
}: {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  options: readonly string[];
  customLabel: string;
  maxLength: number;
  required?: boolean;
}) {
  const [custom, setCustom] = useState(false);

  return (
    <div className="grid min-w-0 content-start gap-1.5 text-sm font-bold">
      <label htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        name={custom ? undefined : name}
        defaultValue=""
        onChange={(event) => setCustom(event.currentTarget.value === "__other__")}
        className="enquiry-select"
        required={required}
      >
        <option value="" disabled={required}>{placeholder}</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
        <option value="__other__">Other</option>
      </select>
      {custom && (
        <Input
          id={`${id}-other`}
          name={name}
          label={customLabel}
          minLength={2}
          maxLength={maxLength}
          autoComplete={name === "city" ? "address-level2" : name === "state" ? "address-level1" : undefined}
          required
        />
      )}
    </div>
  );
}

const states = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh",
  "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra",
  "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

export function EnquiryLocation({
  prefix, cities = [],
}: {
  prefix: string;
  cities?: readonly string[];
}) {
  return (
    <>
      <EnquiryChoice
        id={`${prefix}-state`}
        name="state"
        label="State or union territory"
        placeholder="Select a state or union territory"
        options={states}
        customLabel="Enter your state or region"
        maxLength={90}
        required
      />
      <EnquiryChoice
        id={`${prefix}-city`}
        name="city"
        label="City or locality"
        placeholder="Select a city or locality"
        options={[...new Set([...defaultCities, ...cities])]}
        customLabel="Enter your city or locality"
        maxLength={90}
        required
      />
    </>
  );
}

export function EnquiryArea({ id }: { id: string }) {
  return (
    <EnquiryChoice
      id={id}
      name="area"
      label="Approximate area (optional)"
      placeholder="Select an area in sq ft or m²"
      options={areaRanges}
      customLabel="Enter the approximate area with its unit"
      maxLength={80}
    />
  );
}
