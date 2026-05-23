import { CartesianGrid, Line, LineChart, XAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "#/components/ui/chart";

interface RevenueTrendChartProps {
  data: { month: string; amount: string }[];
}

const chartConfig = {
  amount: {
    label: "Revenue",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const RevenueTrendChart = ({ data }: RevenueTrendChartProps) => {
  const total = data.reduce((acc, curr) => acc + Number(curr.amount), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue Trend</CardTitle>
        <CardDescription>Monthly revenue over time</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 text-3xl font-bold tracking-tight">
          ${total.toLocaleString()}
        </div>
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-64 w-full"
        >
          <LineChart
            accessibilityLayer
            data={data.map((d) => ({ ...d, amount: Number(d.amount) }))}
            margin={{ left: 12, right: 12 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  className="w-37.5"
                  formatter={(value) => `$${Number(value).toLocaleString()}`}
                />
              }
            />
            <Line
              dataKey="amount"
              type="monotone"
              stroke="var(--color-chart-1)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};

export default RevenueTrendChart;
