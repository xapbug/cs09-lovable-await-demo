import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { month: "Jan", calls: 120, successful: 82 },
  { month: "Feb", calls: 180, successful: 125 },
  { month: "Mar", calls: 250, successful: 168 },
  { month: "Apr", calls: 310, successful: 220 },
  { month: "May", calls: 280, successful: 195 },
  { month: "Jun", calls: 390, successful: 272 },
  { month: "Jul", calls: 450, successful: 315 },
  { month: "Aug", calls: 520, successful: 368 },
  { month: "Sep", calls: 480, successful: 340 },
  { month: "Oct", calls: 560, successful: 398 },
  { month: "Nov", calls: 620, successful: 445 },
  { month: "Dec", calls: 700, successful: 510 },
];

const CallsChart = () => {
  return (
    <div className="glass-card rounded-xl p-6 animate-slide-in" style={{ animationDelay: "320ms" }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display font-semibold text-foreground text-lg">Calls Overview</h3>
          <p className="text-sm text-muted-foreground">Monthly call performance</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Total Calls
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-success" /> Successful
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(172, 66%, 50%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(172, 66%, 50%)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorSuccess" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(152, 60%, 48%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(152, 60%, 48%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(228, 12%, 18%)" />
          <XAxis dataKey="month" stroke="hsl(215, 12%, 55%)" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="hsl(215, 12%, 55%)" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(228, 14%, 12%)",
              border: "1px solid hsl(228, 12%, 18%)",
              borderRadius: "8px",
              fontSize: "12px",
              color: "hsl(210, 20%, 92%)",
            }}
          />
          <Area type="monotone" dataKey="calls" stroke="hsl(172, 66%, 50%)" fill="url(#colorCalls)" strokeWidth={2} />
          <Area type="monotone" dataKey="successful" stroke="hsl(152, 60%, 48%)" fill="url(#colorSuccess)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CallsChart;
