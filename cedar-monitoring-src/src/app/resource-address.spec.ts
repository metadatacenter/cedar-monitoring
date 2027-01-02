import { afterEach, describe, expect, it } from "vitest";
import { resourcePathId, resourceSelector, useDeploymentDomain } from "./resource-address";

/**
 * The compact address of a folder or artifact, across the deployment's base, the form an identifier
 * arrives in and the collection. The server expands a short selector onto its own base only, so the
 * browser may shorten an identity on that base and nothing else.
 */
const UUID = "0f1e2d3c-4b5a-4968-8776-655443322110";
const COLLECTIONS = ["folders", "templates", "template-elements", "template-fields", "template-instances"];
const BASES: Record<string, string | null> = {
  "a development deployment": "https://repo.metadatacenter.orgx/",
  "the production deployment": "https://repo.metadatacenter.org/",
  "a deployment not yet known": null,
};
// Each form gives the identifier, and whether it is this deployment's own identity.
const FORMS: Record<string, (collection: string, base: string | null) => { id: string; own: boolean }> = {
  "its own identity": (c, b) => ({ id: `${b ?? "https://repo.metadatacenter.orgx/"}${c}/${UUID}`, own: !!b }),
  "its own identity with an upper-case uuid": (c, b) => ({ id: `${b ?? "https://repo.metadatacenter.orgx/"}${c}/${UUID.toUpperCase()}`, own: !!b }),
  "another CEDAR host's identity": (c, b) => ({ id: `https://repo.metadatacenter.${b?.includes(".org/") ? "orgx" : "org"}/${c}/${UUID}`, own: false }),
  "its own host over http": (c, b) => ({ id: `${(b ?? "https://repo.metadatacenter.orgx/").replace("https:", "http:")}${c}/${UUID}`, own: false }),
  "a malformed uuid": (c, b) => ({ id: `${b ?? "https://repo.metadatacenter.orgx/"}${c}/${UUID.slice(1)}`, own: false }),
  "a name rather than a uuid": (c, b) => ({ id: `${b ?? "https://repo.metadatacenter.orgx/"}${c}/home`, own: false }),
  "a trailing slash": (c, b) => ({ id: `${b ?? "https://repo.metadatacenter.orgx/"}${c}/${UUID}/`, own: false }),
  "a user rather than a resource": (_c, b) => ({ id: `${b ?? "https://repo.metadatacenter.orgx/"}users/${UUID}`, own: false }),
};

const cases: [string, string, string][] = [];
for (const base of Object.keys(BASES))
  for (const form of Object.keys(FORMS)) for (const collection of COLLECTIONS) cases.push([base, form, collection]);

describe("compact resource addresses", () => {
  afterEach(() => useDeploymentDomain(null));

  it.each(cases)("on %s, %s in %s", (baseName, formName, collection) => {
    const base = BASES[baseName];
    useDeploymentDomain(base && new URL(base).hostname.slice("repo.".length));
    const { id, own } = FORMS[formName](collection, base);
    const uuid = id.slice(id.lastIndexOf("/") + 1);
    expect(resourceSelector(id)).toBe(own ? `${collection}/${uuid}` : id);
    expect(resourcePathId(id)).toBe(own ? uuid : id);
  });

  it.each(COLLECTIONS)("leaves a typed %s selector as it is, and takes its uuid for a path", (collection) => {
    useDeploymentDomain("metadatacenter.orgx");
    expect(resourcePathId(`${collection}/${UUID}`)).toBe(UUID);
    expect(resourceSelector(`${collection}/${UUID}`)).toBe(`${collection}/${UUID}`);
  });

  it("learns the base from the deployment's domain", () => {
    useDeploymentDomain("metadatacenter.org");
    expect(resourceSelector(`https://repo.metadatacenter.org/templates/${UUID}`)).toBe(`templates/${UUID}`);
    expect(resourceSelector(`https://repo.metadatacenter.orgx/templates/${UUID}`)).toBe(
      `https://repo.metadatacenter.orgx/templates/${UUID}`,
    );
    useDeploymentDomain(undefined);
    expect(resourceSelector(`https://repo.metadatacenter.org/templates/${UUID}`)).toBe(
      `https://repo.metadatacenter.org/templates/${UUID}`,
    );
  });
});
