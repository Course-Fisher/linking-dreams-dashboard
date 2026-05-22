import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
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

interface RevenueByCourseChartProps {
  data: { courseId: number; courseTitle: string; amount: string }[];
}

const chartConfig = {
  amount: {
    label: "Revenue",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const RevenueByCourseChart = ({ data }: RevenueByCourseChartProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue by Course</CardTitle>
        <CardDescription>Revenue breakdown across your courses</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-64 w-full"
        >
          <BarChart
            accessibilityLayer
            data={data.map((d) => ({ ...d, amount: Number(d.amount) }))}
            margin={{ left: 12, right: 12 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="courseTitle"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              angle={-20}
              textAnchor="end"
              height={60}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  className="w-37.5"
                  formatter={(value) => `$${Number(value).toLocaleString()}`}
                />
              }
            />
            <Bar
              dataKey="amount"
              fill="var(--color-chart-2)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};

export default RevenueByCourseChart;
