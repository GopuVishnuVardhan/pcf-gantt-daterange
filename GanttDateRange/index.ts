import { IInputs, IOutputs } from "./generated/ManifestTypes";

export class GanttDateRange implements ComponentFramework.StandardControl<IInputs, IOutputs> {
  private _container!: HTMLDivElement;
  private _context!: ComponentFramework.Context<IInputs>;
  private _notifyOutputChanged!: () => void;

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  constructor() {}

  public init(
    context: ComponentFramework.Context<IInputs>,
    notifyOutputChanged: () => void,
    state: ComponentFramework.Dictionary,
    container: HTMLDivElement
  ): void {
    this._context = context;
    this._notifyOutputChanged = notifyOutputChanged;
    this._container = container;
    this._buildUI(context);
  }

  private _buildUI(context: ComponentFramework.Context<IInputs>): void {
    const style = document.createElement("style");
    style.textContent = `
      .gvv-gantt-wrapper {
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        width: 100%;
        overflow-x: auto;
        background: #ffffff;
        border-radius: 12px;
        box-shadow: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06);
        padding: 16px;
        box-sizing: border-box;
      }
      .gvv-gantt-title {
        font-size: 15px;
        font-weight: 700;
        color: #111827;
        margin-bottom: 16px;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .gvv-gantt-chart {
        min-width: 600px;
      }
      .gvv-gantt-header {
        display: flex;
        margin-bottom: 8px;
      }
      .gvv-gantt-label-col {
        width: 180px;
        flex-shrink: 0;
        font-size: 11px;
        font-weight: 600;
        color: #6b7280;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        padding: 0 8px;
      }
      .gvv-gantt-timeline-header {
        flex: 1;
        display: flex;
        position: relative;
        height: 24px;
      }
      .gvv-gantt-month-label {
        position: absolute;
        font-size: 11px;
        font-weight: 600;
        color: #6b7280;
        white-space: nowrap;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .gvv-gantt-row {
        display: flex;
        align-items: center;
        margin-bottom: 8px;
        min-height: 36px;
      }
      .gvv-gantt-row-label {
        width: 180px;
        flex-shrink: 0;
        font-size: 13px;
        color: #374151;
        font-weight: 500;
        padding: 0 8px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .gvv-gantt-row-timeline {
        flex: 1;
        position: relative;
        height: 28px;
        background: #f3f4f6;
        border-radius: 4px;
      }
      .gvv-gantt-bar {
        position: absolute;
        height: 100%;
        border-radius: 6px;
        display: flex;
        align-items: center;
        padding: 0 8px;
        font-size: 11px;
        font-weight: 600;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        cursor: pointer;
        transition: filter 0.15s ease, transform 0.1s ease;
        box-shadow: 0 1px 3px rgba(0,0,0,0.2);
      }
      .gvv-gantt-bar:hover {
        filter: brightness(1.1);
        transform: scaleY(1.05);
      }
      .gvv-gantt-tooltip {
        position: fixed;
        background: #1e293b;
        color: #fff;
        padding: 8px 12px;
        border-radius: 8px;
        font-size: 12px;
        pointer-events: none;
        z-index: 9999;
        display: none;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        max-width: 220px;
        line-height: 1.6;
      }
      .gvv-gantt-today-line {
        position: absolute;
        top: -4px;
        bottom: -4px;
        width: 2px;
        background: #ef4444;
        z-index: 10;
      }
      .gvv-gantt-today-line::before {
        content: 'Today';
        position: absolute;
        top: -18px;
        left: 4px;
        font-size: 10px;
        font-weight: 600;
        color: #ef4444;
        white-space: nowrap;
      }
      .gvv-gantt-empty {
        text-align: center;
        padding: 40px 20px;
        color: #9ca3af;
        font-size: 14px;
      }
      .gvv-gantt-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid #f3f4f6;
      }
      .gvv-gantt-legend-item {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: #374151;
      }
      .gvv-gantt-legend-dot {
        width: 12px;
        height: 12px;
        border-radius: 3px;
      }
    `;
    this._container.appendChild(style);

    const wrapper = document.createElement("div");
    wrapper.className = "gvv-gantt-wrapper";

    const title = document.createElement("div");
    title.className = "gvv-gantt-title";
    title.innerHTML = "📊 Project Schedule";
    wrapper.appendChild(title);

    const tooltip = document.createElement("div");
    tooltip.className = "gvv-gantt-tooltip";
    document.body.appendChild(tooltip);

    // Sample data for demonstration
    const today = new Date();
    const tasks = this._getSampleTasks(today);

    if (tasks.length === 0) {
      const empty = document.createElement("div");
      empty.className = "gvv-gantt-empty";
      empty.innerHTML = "📭 No tasks found.<br>Add records with Start Date and End Date fields.";
      wrapper.appendChild(empty);
      this._container.appendChild(wrapper);
      return;
    }

    // Calculate date range
    const minDate = new Date(Math.min(...tasks.map(t => t.start.getTime())));
    const maxDate = new Date(Math.max(...tasks.map(t => t.end.getTime())));
    minDate.setDate(1);
    maxDate.setMonth(maxDate.getMonth() + 1, 0);
    const totalDays = Math.ceil((maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));

    const chart = document.createElement("div");
    chart.className = "gvv-gantt-chart";

    // Header with month labels
    const header = document.createElement("div");
    header.className = "gvv-gantt-header";

    const labelCol = document.createElement("div");
    labelCol.className = "gvv-gantt-label-col";
    labelCol.textContent = "Task";

    const timelineHeader = document.createElement("div");
    timelineHeader.className = "gvv-gantt-timeline-header";

    // Add month labels
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const cursor = new Date(minDate);
    while (cursor <= maxDate) {
      const dayOffset = Math.floor((cursor.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));
      const label = document.createElement("div");
      label.className = "gvv-gantt-month-label";
      label.style.left = `${(dayOffset / totalDays) * 100}%`;
      label.textContent = `${months[cursor.getMonth()]} ${cursor.getFullYear()}`;
      timelineHeader.appendChild(label);
      cursor.setMonth(cursor.getMonth() + 1);
      cursor.setDate(1);
    }

    header.appendChild(labelCol);
    header.appendChild(timelineHeader);
    chart.appendChild(header);

    const colors = ["#6366f1","#f59e0b","#10b981","#ef4444","#3b82f6","#8b5cf6","#f97316","#14b8a6"];

    // Rows
    tasks.forEach((task, idx) => {
      const row = document.createElement("div");
      row.className = "gvv-gantt-row";

      const rowLabel = document.createElement("div");
      rowLabel.className = "gvv-gantt-row-label";
      rowLabel.textContent = task.name;
      rowLabel.title = task.name;

      const rowTimeline = document.createElement("div");
      rowTimeline.className = "gvv-gantt-row-timeline";

      // Today line
      const todayOffset = Math.floor((today.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));
      if (todayOffset >= 0 && todayOffset <= totalDays) {
        const todayLine = document.createElement("div");
        todayLine.className = "gvv-gantt-today-line";
        todayLine.style.left = `${(todayOffset / totalDays) * 100}%`;
        rowTimeline.appendChild(todayLine);
      }

      const startOffset = Math.max(0, Math.floor((task.start.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24)));
      const endOffset = Math.floor((task.end.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));
      const barLeft = (startOffset / totalDays) * 100;
      const barWidth = Math.max(1, ((endOffset - startOffset) / totalDays) * 100);
      const color = colors[idx % colors.length];

      const bar = document.createElement("div");
      bar.className = "gvv-gantt-bar";
      bar.style.left = `${barLeft}%`;
      bar.style.width = `${barWidth}%`;
      bar.style.background = `linear-gradient(135deg, ${color}, ${color}cc)`;
      bar.textContent = task.name;

      const duration = Math.ceil((task.end.getTime() - task.start.getTime()) / (1000 * 60 * 60 * 24));
      bar.addEventListener("mouseenter", (e) => {
        tooltip.style.display = "block";
        tooltip.innerHTML = `<strong>${task.name}</strong><br>Start: ${task.start.toLocaleDateString()}<br>End: ${task.end.toLocaleDateString()}<br>Duration: ${duration} days<br>Status: ${task.status}`;
      });
      bar.addEventListener("mousemove", (e) => {
        tooltip.style.left = `${e.clientX + 12}px`;
        tooltip.style.top = `${e.clientY - 10}px`;
      });
      bar.addEventListener("mouseleave", () => { tooltip.style.display = "none"; });

      rowTimeline.appendChild(bar);
      row.appendChild(rowLabel);
      row.appendChild(rowTimeline);
      chart.appendChild(row);
    });

    // Legend
    const legend = document.createElement("div");
    legend.className = "gvv-gantt-legend";
    tasks.slice(0, 5).forEach((task, idx) => {
      const item = document.createElement("div");
      item.className = "gvv-gantt-legend-item";
      const dot = document.createElement("div");
      dot.className = "gvv-gantt-legend-dot";
      dot.style.background = colors[idx % colors.length];
      item.appendChild(dot);
      item.appendChild(document.createTextNode(task.name));
      legend.appendChild(item);
    });

    wrapper.appendChild(chart);
    wrapper.appendChild(legend);
    this._container.appendChild(wrapper);
  }

  private _getSampleTasks(today: Date): {name: string; start: Date; end: Date; status: string}[] {
    const d = (offset: number) => {
      const d = new Date(today);
      d.setDate(d.getDate() + offset);
      return d;
    };
    return [
      { name: "Requirements Gathering", start: d(-30), end: d(-15), status: "Completed" },
      { name: "UI/UX Design", start: d(-18), end: d(-5), status: "Completed" },
      { name: "Backend Development", start: d(-10), end: d(10), status: "In Progress" },
      { name: "Frontend Development", start: d(-5), end: d(20), status: "In Progress" },
      { name: "Integration & Testing", start: d(15), end: d(35), status: "Planned" },
      { name: "UAT", start: d(30), end: d(45), status: "Planned" },
      { name: "Go Live", start: d(44), end: d(50), status: "Planned" },
    ];
  }

  public updateView(context: ComponentFramework.Context<IInputs>): void {
    this._context = context;
    // In a real dataset component, read context.parameters.dataSet records here
  }

  public getOutputs(): IOutputs {
    return {};
  }

  public destroy(): void {
    const tooltip = document.querySelector(".gvv-gantt-tooltip");
    if (tooltip) tooltip.remove();
    this._container.innerHTML = "";
  }
}

