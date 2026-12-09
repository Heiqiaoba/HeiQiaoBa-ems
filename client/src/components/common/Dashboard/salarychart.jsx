import { TrendingUp } from "lucide-react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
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
    if (balancedata) {
        for (let index = 0; index < balancedata.balance.length; index++) {
            chartData.push(
                {
                    month: balancedata.balance[index]["expensemonth"],
                    SalriesPaid: balancedata.balance[index]["totalexpenses"],
                    AvailableAmount: balancedata.balance[index]["availableamount"]
                }
            )
        }
    }
    const chartConfig = {
        desktop: {
            label: t('hr.salariesPaid'),
            color: "hsl(var(--chart-1))",
        },
        mobile: {
            label: t('hr.availableBalance'),
            color: "hsl(var(--chart-2))",
        },
    }

    let trendingUp = 0

    // 至少需要两个数据点才能计算环比；空数据时避免 undefined[...] 崩溃
    if (chartData.length >= 2) {
        const prev = chartData[chartData.length - 2]["AvailableAmount"] || 0
        const curr = chartData[chartData.length - 1]["AvailableAmount"] || 0
        trendingUp += prev ? Math.round(((curr - prev) * 100) / prev) : 0
    }
    return (
        <div className="hqb-salary-container flex flex-col min-[250px]:gap-3 sm:gap-1 h-auto">
            <div className="hqb-heading px-2 my-2 min-[250px]:px-3">
                <h1 className="min-[250px]:text-xl xl:text-3xl font-bold min-[250px]:text-center sm:text-start">{t('hr.balanceChart')}</h1>
            </div>
            <Card className="mx-2">
                <CardHeader>
                    <CardTitle className="min-[250px]:text-xs sm:text-md md:text-lg lg:text-xl">{t('hr.availableAmount')} : {chartData.length > 0 ? chartData[chartData.length - 1]["AvailableAmount"] : 0}</CardTitle>
                    <CardDescription className="min-[250px]:text-xs sm:text-md md:text-lg lg:text-xl">
                        {t('hr.salariesChart')}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={chartConfig}>
                        <AreaChart
                            accessibilityLayer
                            data={chartData}
                            margin={{
                                left: 12,
                                right: 12,
                            }}
                        >
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                tickFormatter={(value) => value.slice(0, 3)}
                            />
                            <ChartTooltip
                                cursor={false}
                                content={<ChartTooltipContent indicator="line" className="p-2" />}
                                className="p-[2px] flex gap-1 items-center min-[250px]:text-xs sm:text-xs"
                            />
                            <Area
                                dataKey="SalriesPaid"
                                type="natural"
                                fill="var(--color-mobile)"
                                fillOpacity={0.4}
                                stroke="var(--color-mobile)"
                                stackId="a"
                            />
                            <Area
                                dataKey="AvailableAmount"
                                type="natural"
                                fill="var(--color-desktop)"
                                fillOpacity={0.4}
                                stroke="var(--color-desktop)"
                                stackId="a"
                            />
                            <ChartLegend content={<ChartLegendContent />} />
                        </AreaChart>
                    </ChartContainer>
                </CardContent>
                <CardFooter>
                    <div className="flex w-full items-start gap-2 text-sm">
                        <div className="grid gap-2">
                            <div className="flex items-center gap-2 font-medium leading-none">
                                {t('hr.trendingUp', trendingUp)}
                                <TrendingUp className="h-4 w-4" />
                            </div>
                            <div className="flex items-center gap-2 leading-none text-muted-foreground">
                                {chartData.length > 0 ? `${chartData[0]["month"]} ${new Date().getFullYear()} - ${chartData[chartData.length - 1]["month"]} ${new Date().getFullYear()}` : null}
                            </div>
                        </div>
                    </div>
                </CardFooter>
            </Card>
        </div>
    )
}