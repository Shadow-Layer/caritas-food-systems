import { pool } from "../db";

export type District = "Rushinga" | "Mbire";

export type WardFixture = {
  id: string;
  district: District;
  label: string;
};

export type WardRegister = {
  dataClass: "synthetic";
  version: string;
  source: string;
  rights: string;
  wards: WardFixture[];
};

const districts = new Set<District>(["Rushinga", "Mbire"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredText(value: unknown, field: string) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Ward register ${field} must be a non-empty string.`);
  }
  return value.trim();
}

export function validateWardRegister(input: unknown): WardRegister {
  if (!isRecord(input)) throw new Error("Ward register must be a JSON object.");

  if (input.dataClass !== "synthetic" && input.dataClass !== "authoritative") {
    throw new Error('Ward register dataClass must be "synthetic" or "authoritative".');
  }
  if (input.dataClass === "authoritative") {
    throw new Error(
      "Authoritative ward register imports are blocked until a separate authority and rights verification gate exists.",
    );
  }

  const version = requiredText(input.version, "version");
  const source = requiredText(input.source, "source");
  const rights = requiredText(input.rights, "rights");
  if (!Array.isArray(input.wards) || input.wards.length === 0) {
    throw new Error("Ward register wards must be a non-empty array.");
  }

  const ids = new Set<string>();
  const districtLabels = new Set<string>();
  const wards = input.wards.map((value, index): WardFixture => {
    if (!isRecord(value)) throw new Error(`Ward register row ${index + 1} must be an object.`);
    const id = requiredText(value.id, `row ${index + 1} id`);
    if (value.id !== id) {
      throw new Error(`Ward register row ${index + 1} stable ward ID must not contain surrounding whitespace.`);
    }
    const district = value.district;
    if (typeof district !== "string" || !districts.has(district as District)) {
      throw new Error(`Ward register row ${index + 1} has unsupported district.`);
    }
    const label = requiredText(value.label, `row ${index + 1} label`);
    const districtLabel = `${district.toLowerCase()}\u0000${label.toLocaleLowerCase()}`;
    if (ids.has(id)) throw new Error(`Ward register contains duplicate ward ID: ${id}.`);
    if (districtLabels.has(districtLabel)) {
      throw new Error(`Ward register contains duplicate district/label: ${district} / ${label}.`);
    }
    ids.add(id);
    districtLabels.add(districtLabel);
    return { id, district: district as District, label };
  });

  return { dataClass: "synthetic", version, source, rights, wards };
}

export function filterWardFixtures(
  wards: WardFixture[],
  district: "" | District,
) {
  return district ? wards.filter((ward) => ward.district === district) : wards;
}

export async function listWards(district: "" | District = ""): Promise<WardFixture[]> {
  const result = await pool.query(
    `select id,district,label from wards
     where ($1 = '' or district = $1)
     order by case district when 'Rushinga' then 0 else 1 end,label,id`,
    [district],
  );
  return result.rows.map((row) => ({
    id: row.id,
    district: row.district as District,
    label: row.label,
  }));
}
