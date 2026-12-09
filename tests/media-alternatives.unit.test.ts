import { describe, expect, it } from "vitest";
import { captionLanguage, normalizeVtt, parseAlternatives, validateAlternativeKinds } from "../app/publications/alternatives";
import { presentedMedia } from "../app/publications/media";

const media = "a22d7ad2-acde-42db-bb75-218c31278c19";
const sample = "WEBVTT\n\n00:00.000 --> 00:01.000\nBonjour\n";
function form(input: unknown) {
  const values = new FormData();
  values.set("mediaAlternatives", JSON.stringify(input));
  return values;
}
describe("Alternatives des médias", () => {
  it("valide et normalise un WebVTT sans servir les blocs non nécessaires", () => {
    const source = "\uFEFFWEBVTT\r\n\r\nSTYLE\r\n::cue { color: red }\r\n\r\nCUE\r\n00:00.000 --> 00:01.000 align:center\r\n<b>Bonjour</b>\r\n";
    expect(normalizeVtt(source)).toBe(sample);
    expect(normalizeVtt(normalizeVtt(source)!)).toBe(sample);
    expect(normalizeVtt("WEBVTT\n\n00:02.000 --> 00:01.000\nInversé\n")).toBeNull();
    expect(normalizeVtt("Simple texte sans en-tête")).toBeNull();
  });
  it("garde une piste par langue canonique, jusqu’à cinq", () => {
    expect(captionLanguage("fr-ca")).toBe("fr-CA");
    expect(captionLanguage("fr_FR")).toBeNull();
    const tracks = ["fr","en","es","it","de"].map(language => ({ language, vtt: sample }));
    expect(parseAlternatives(form({ [media]: { tracks } }), [media])?.[media]?.tracks).toHaveLength(5);
    expect(() => parseAlternatives(form({ [media]: { tracks: [...tracks, { language: "ar", vtt: sample }] } }), [media])).toThrow(/cinq/);
    expect(() => parseAlternatives(form({ [media]: { tracks: [{ language: "FR", vtt: sample }, tracks[0]] } }), [media])).toThrow(/une seule piste/);
  });
  it("refuse les alternatives portant sur un média non sélectionné ou de mauvais type", () => {
    const parsed = parseAlternatives(form({ [media]: { alt: "Ciel de nuit" } }), [media]);
    expect(() => validateAlternativeKinds([{ id: media, kind: "MUSIC" }], parsed)).toThrow(/type du média/);
    expect(() => parseAlternatives(form({ [media]: { alt: "privé" } }), [])).toThrow(/pas sélectionné/);
  });
  it("ne met que les URLs des pistes, pas leurs extraits, dans la présentation du lecteur", () => {
    const output = presentedMedia(media, { mediaId: media, position: 2, kind: "VIDEO", altText: null, audioTranscript: null, captionLanguages: ["fr"] });
    expect(output.tracks?.[0]?.url).toBe(`/publications/${media}/media/2/sous-titres/${media}/fr`);
    expect(JSON.stringify(output)).not.toContain("WEBVTT");
  });
});
