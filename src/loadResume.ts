import yaml from "js-yaml";
import resumeYaml from "../source/resume.yaml?raw";
import type { Resume } from "./types";

function asString(value: unknown, field: string): string {
  if (value === undefined || value === null || String(value).trim() === "") {
    throw new Error(`resume.yaml: ${field} is required`);
  }
  return String(value);
}

function optionalString(value: unknown): string {
  return value === undefined || value === null ? "" : String(value);
}

export function loadResume(): Resume {
  const parsed = yaml.load(resumeYaml);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("resume.yaml must be an object");
  }

  const data = parsed as Record<string, unknown>;
  return {
    createdAt: asString(data.createdAt, "createdAt"),
    photoPath: typeof data.photoPath === "string" && data.photoPath.trim() ? data.photoPath : undefined,
    name: asString(data.name, "name"),
    kana: asString(data.kana, "kana"),
    birthDate: asString(data.birthDate, "birthDate"),
    age: asString(data.age, "age"),
    gender: asString(data.gender, "gender"),
    address: asString(data.address, "address"),
    addressKana: asString(data.addressKana, "addressKana"),
    phone: asString(data.phone, "phone"),
    email: asString(data.email, "email"),
    contactAddress: optionalString(data.contactAddress),
    contactAddressKana: optionalString(data.contactAddressKana),
    contactPhone: optionalString(data.contactPhone),
    contactEmail: optionalString(data.contactEmail),
    education: Array.isArray(data.education) ? (data.education as Resume["education"]) : [],
    workExperience: Array.isArray(data.workExperience) ? (data.workExperience as Resume["workExperience"]) : [],
    licenses: Array.isArray(data.licenses) ? (data.licenses as Resume["licenses"]) : [],
    motivation: typeof data.motivation === "string" ? data.motivation : "",
    requests: typeof data.requests === "string" ? data.requests : "",
  };
}
