import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/layout/InfoPage";

export const metadata: Metadata = { title: "Velikostní tabulka" };

const TOPS = [
  { size: "XS", chest: "82–86", waist: "66–70" },
  { size: "S", chest: "87–91", waist: "71–75" },
  { size: "M", chest: "92–97", waist: "76–81" },
  { size: "L", chest: "98–103", waist: "82–88" },
  { size: "XL", chest: "104–110", waist: "89–96" },
];

const BOTTOMS = [
  { size: "S", waist: "74–78", hips: "94–98" },
  { size: "M", waist: "79–84", hips: "99–103" },
  { size: "L", waist: "85–91", hips: "104–109" },
  { size: "XL", waist: "92–99", hips: "110–116" },
];

export default function SizeChartPage() {
  return (
    <InfoPage
      eyebrow="Pomoc s výběrem"
      title="Velikostní tabulka"
      intro="Rozměry těla v centimetrech. Pokud jste mezi velikostmi, doporučujeme spíš větší."
      placeholder="Hodnoty jsou orientační a vycházejí z obecného značení velikostí, ne z rozměrů konkrétních kousků. Před spuštěním je nahraďte skutečnými rozměry vašeho zboží."
    >
      <InfoSection title="Trička, mikiny, svetry, bundy a šaty">
        <Table
          headers={["Velikost", "Obvod hrudníku", "Obvod pasu"]}
          rows={TOPS.map((row) => [row.size, row.chest, row.waist])}
        />
      </InfoSection>

      <InfoSection title="Kalhoty">
        <Table headers={["Velikost", "Obvod pasu", "Obvod boků"]} rows={BOTTOMS.map((row) => [row.size, row.waist, row.hips])} />
      </InfoSection>

      <InfoSection title="Jak se správně změřit">
        <p>Hrudník měřte v nejširším místě, pas v nejužším místě trupu a boky v nejširším místě. Metr veďte volně, nestahujte ho.</p>
        <p>
          Některé kousky mají záměrně volnější střih, například Oversize tričko Atelier a Široké kalhoty Pleat. Chcete poradit s konkrétním
          produktem? Zeptejte se <Link href="/kontakt" className="text-ink underline underline-offset-4">nás</Link> nebo online poradce.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line">
      <table className="w-full text-left text-sm">
        <thead className="bg-sand text-ink">
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col" className="px-5 py-3 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, index) => (
                <td key={index} className={`px-5 py-3 ${index === 0 ? "font-medium text-ink" : ""}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
