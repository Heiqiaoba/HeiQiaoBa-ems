import { TrendingUp, TrendingDown } from "lucide-react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { useI18n } from "../../../i18n/index.jsx"

export const SalaryChart = ({ balancedata }) => {
    const { t } = useI18n()
    const chartData = []
    if (balancedata?.balance) {
        for (let index = 0; index < balancedata.balance.length; index++) {
            chartData.push({
                month: balancedata.balance[index]["expensemonth"],
                SalriesPaid: balancedata.balance[index]["totalexpenses"],
                AvailableAmount: balancedata.balance[index]["availableamount"],
            })
        }
    }
    const chartConfig = {
        desktop: { label: t('hr.salariesPaid'), color: "hsl(var(--chart-1))" },
        mobile: { label: t('hr.availableBalance'), color: "hsl(var(--chart-2))" },
    }

    let trendingUp = 0
    if (chartData.length >= 2) {
        const prev = chartData[chartData.length - 2]["AvailableAmount"] || 0
        const curr = chartData[chartData.length - 1]["AvailableAmount"] || 0
        trendingUp += prev ? Math.round(((curr - prev) * 100) / prev) : 0
    }

    return (
        <div className="flex h-full flex-col">
            <div className="hqb-card-header">
                <div>
                    <h2 className="hqb-card-title">{t('hr.balanceChart')}</h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                        {t('hr.availableAmount')}: <span className="font-semibold text-slate-800">{chartData.length > 0 ? chartData[chartData.length - 1]["AvailableAmount"] : 0}</span>
                    </p>
                </div>
                <span className={`hqb-badge ${trendingUp >= 0 ? "hqb-badge-success" : "hqb-badge-danger"}`}>
                    {trendingUp >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                    {trendingUp}%
                </span>
            </div>
            <div className="hqb-card-body flex-1">
                <ChartContainer config={chartConfig} className="h-[240px] w-full">
                    <AreaChart accessibilityLayer data={chartData} margin={{ left: 12, right: 12 }}>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(v) => v.slice(0, 3)} />
                        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                        <Area dataKey="SalriesPaid" type="natural" fill="var(--color-mobile)" fillOpacity={0.25} stroke="var(--color-mobile)" strokeWidth={2} stackId="a" />
                        <Area dataKey="AvailableAmount" type="natural" fill="var(--color-desktop)" fillOpacity={0.25} stroke="var(--color-desktop)" strokeWidth={2} stackId="a" />
                        <ChartLegend content={<ChartLegendContent />} />
                    </AreaChart>
                </ChartContainer>
            </div>
        </div>
    )
}
