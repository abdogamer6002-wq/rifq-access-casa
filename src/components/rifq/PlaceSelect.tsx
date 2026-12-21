import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useT } from "@/lib/rifq/i18n";
import { useDb } from "@/lib/rifq/store";

/** Venue picker over the 18 pilot places, optionally with a "street obstacle" entry. */
export function PlaceSelect({
  id,
  value,
  onChange,
  street = false,
  describedBy,
  invalid = false,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  street?: boolean;
  describedBy?: string | undefined;
  invalid?: boolean;
}) {
  const { t, dir } = useT();
  const places = useDb("places");
  const item = "min-h-12 cursor-pointer rounded-xl text-base";
  return (
    <Select value={value} onValueChange={onChange} dir={dir}>
      <SelectTrigger
        id={id}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        className="field h-auto min-h-12 gap-2 whitespace-normal rounded-2xl border-line bg-surface px-3.5 text-start text-base shadow-none"
      >
        <SelectValue placeholder={t("pick_place")} />
      </SelectTrigger>
      <SelectContent className="max-w-[min(24rem,92vw)] rounded-2xl border-line">
        {street && (
          <SelectItem value="street" className={item}>
            {t("street_obstacle")}
          </SelectItem>
        )}
        {places.map((p) => (
          <SelectItem key={p.id} value={p.id} className={item}>
            {p.name} · {t(`d_${p.district}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
