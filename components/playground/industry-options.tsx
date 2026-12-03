import { industryOptions } from "@/lib/playground/product-industries"

export function IndustryOptions({ emptyLabel }: { emptyLabel: string }) {
  return <>
    <option value="">{emptyLabel}</option>
    {industryOptions.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
  </>
}
