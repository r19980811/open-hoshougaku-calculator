"use client";

import { useMemo, useState } from "react";

type FieldKey =
  | "annualLivingCost"
  | "requiredYears"
  | "educationCost"
  | "mortgageBalance"
  | "funeralAndReserve"
  | "financialAssets"
  | "survivorPensionTotal"
  | "otherBenefits";

type FormState = Record<FieldKey, number>;

const initialForm: FormState = {
  annualLivingCost: 3600000,
  requiredYears: 20,
  educationCost: 8000000,
  mortgageBalance: 0,
  funeralAndReserve: 3000000,
  financialAssets: 3000000,
  survivorPensionTotal: 12000000,
  otherBenefits: 0,
};

const fields: {
  key: FieldKey;
  label: string;
  suffix: string;
  description: string;
}[] = [
  {
    key: "annualLivingCost",
    label: "遺族の年間生活費",
    suffix: "円",
    description: "万が一の後に家族が1年間で使う生活費の目安",
  },
  {
    key: "requiredYears",
    label: "保障が必要な年数",
    suffix: "年",
    description: "子どもの独立や配偶者の老後までなど、保障を見たい期間",
  },
  {
    key: "educationCost",
    label: "教育費の見込み",
    suffix: "円",
    description: "子どもの教育費として残したい金額",
  },
  {
    key: "mortgageBalance",
    label: "住宅ローン残債",
    suffix: "円",
    description: "団信で完済されない場合のみ入力",
  },
  {
    key: "funeralAndReserve",
    label: "葬儀費・予備費",
    suffix: "円",
    description: "葬儀費用や当面の予備資金",
  },
  {
    key: "financialAssets",
    label: "現在の金融資産",
    suffix: "円",
    description: "預貯金・投資信託・株式など、すぐ把握できる資産",
  },
  {
    key: "survivorPensionTotal",
    label: "遺族年金の見込み総額",
    suffix: "円",
    description: "期間中に受け取れる公的給付の概算",
  },
  {
    key: "otherBenefits",
    label: "死亡退職金・その他給付",
    suffix: "円",
    description: "勤務先の死亡退職金、弔慰金など",
  },
];

function formatYen(value: number) {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(value)));
}

export default function Home() {
  const [form, setForm] = useState<FormState>(initialForm);

  const result = useMemo(() => {
    const futureLivingCost = form.annualLivingCost * form.requiredYears;

    const totalNeeded =
      futureLivingCost +
      form.educationCost +
      form.mortgageBalance +
      form.funeralAndReserve;

    const totalAvailable =
      form.financialAssets + form.survivorPensionTotal + form.otherBenefits;

    const requiredCoverage = Math.max(0, totalNeeded - totalAvailable);

    const monthlyIncomeProtection =
      form.requiredYears > 0 ? requiredCoverage / (form.requiredYears * 12) : 0;

    return {
      futureLivingCost,
      totalNeeded,
      totalAvailable,
      requiredCoverage,
      monthlyIncomeProtection,
    };
  }, [form]);

  const updateValue = (key: FieldKey, value: string) => {
    const numericValue = Number(value.replace(/,/g, ""));

    setForm((current) => ({
      ...current,
      [key]: Number.isNaN(numericValue) ? 0 : numericValue,
    }));
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <section className="mb-8 rounded-3xl bg-white p-6 shadow-sm">
          <p className="mb-2 text-sm font-semibold text-blue-600">
            Open Hoshougaku Calculator Japan
          </p>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            必要保障額をかんたん試算
          </h1>
          <p className="mt-4 max-w-3xl text-slate-600">
            家族の生活費、教育費、住宅ローン、金融資産、遺族年金の目安から、
            死亡保障として準備したい金額を簡易的に計算します。
          </p>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold">入力項目</h2>

            <div className="grid gap-4">
              {fields.map((field) => (
                <label
                  key={field.key}
                  className="block rounded-2xl border border-slate-200 p-4"
                >
                  <div className="mb-2 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">{field.label}</p>
                      <p className="text-sm text-slate-500">
                        {field.description}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm text-slate-500">
                      {field.suffix}
                    </span>
                  </div>

                  <input
                    type="number"
                    inputMode="numeric"
                    value={form[field.key]}
                    onChange={(event) =>
                      updateValue(field.key, event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-lg outline-none focus:border-blue-500"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-slate-900 p-6 text-white shadow-sm">
            <h2 className="text-xl font-bold">試算結果</h2>

            <div className="mt-6 rounded-2xl bg-white/10 p-5">
              <p className="text-sm text-slate-300">必要保障額の目安</p>
              <p className="mt-2 text-4xl font-bold">
                {formatYen(result.requiredCoverage)}
              </p>
            </div>

            <div className="mt-4 rounded-2xl bg-white/10 p-5">
              <p className="text-sm text-slate-300">
                収入保障保険にした場合の月額目安
              </p>
              <p className="mt-2 text-3xl font-bold">
                {formatYen(result.monthlyIncomeProtection)} / 月
              </p>
            </div>

            <div className="mt-6 space-y-3 text-sm text-slate-200">
              <div className="flex justify-between gap-4">
                <span>生活費総額</span>
                <span>{formatYen(result.futureLivingCost)}</span>
              </div>

              <div className="flex justify-between gap-4">
                <span>必要資金合計</span>
                <span>{formatYen(result.totalNeeded)}</span>
              </div>

              <div className="flex justify-between gap-4">
                <span>準備済み資金合計</span>
                <span>{formatYen(result.totalAvailable)}</span>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-white p-4 text-sm text-slate-700">
              <p className="font-bold text-slate-900">計算式</p>
              <p className="mt-2">
                必要保障額 ＝ 生活費総額 ＋ 教育費 ＋ 住宅ローン残債 ＋
                葬儀・予備費 − 金融資産 − 遺族年金見込み − その他給付
              </p>
            </div>

            <p className="mt-4 text-xs leading-6 text-slate-400">
              このツールは一般的な目安を試算するためのものです。実際の必要保障額は、
              家族構成、勤務先制度、住宅ローンの団信、公的年金、税制、保険商品により異なります。
              個別判断は専門家にご相談ください。
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}