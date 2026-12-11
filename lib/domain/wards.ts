export type WardFixture = {
  id: string;
  district: "Rushinga" | "Mbire";
  label: string;
};

export function filterWardFixtures(
  wards: WardFixture[],
  district: "" | "Rushinga" | "Mbire",
) {
  return district ? wards.filter((ward) => ward.district === district) : wards;
}
