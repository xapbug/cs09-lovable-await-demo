import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const data = [
  { name: "Completed", value: 45, color: "hsl(152, 60%, 48%)" },
  { name: "In Progress", value: 30, color: "hsl(172, 66%, 50%)" },
  { name: "Scheduled", value: 15, color: "hsl(272, 60%, 58%)" },
  { name: "Failed", value: 10, color: "hsl(0, 72%, 55%)" },
];

const CampaignStatus = () => {
  return (
    <div className="glass-card rounded-xl p-6 animate-slide-in" style={{ animationDelay: "400ms" }}>
      <h3 className="font-display font-semibold text-foreground text-lg mb-1">Campaign Status</h3>
      <p className="text-sm text-muted-foreground mb-4">Current campaign distribution</p>

      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={4}
            dataKey="value"
            strokeWidth={0}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      <div className="space-y-2.5 mt-2">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-muted-foreground">{item.name}</span>
            </span>
            <span className="font-medium text-foreground">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CampaignStatus;
