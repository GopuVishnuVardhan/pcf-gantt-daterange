# 📊 GVV Gantt Date Range — PCF Component

![PCF](https://img.shields.io/badge/PowerApps-Component%20Framework-742774?style=for-the-badge&logo=microsoft)
![TypeScript](https://img.shields.io/badge/TypeScript-4.x-3178C6?style=for-the-badge&logo=typescript)
![Version](https://img.shields.io/badge/Version-1.0.0-brightgreen?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

> **A Gantt chart PCF control for Microsoft Dataverse — visualizing task schedules, project timelines, and date ranges in model-driven apps with color-coded bars, today-line marker, and interactive tooltips.**

---

## 🎯 Business Case

### Problem Statement

Project management teams using Dynamics 365 / Power Apps face a major gap: there is **no native Gantt view** in model-driven apps. Teams work around this by:

- ❌ **Exporting to Excel** — breaks live data sync, manual effort every time
- ❌ **Microsoft Project integration** — complex licensing, separate tool, not embedded
- ❌ **SharePoint list + Planner** — disconnected from Dataverse CRM data
- ❌ **Power BI embedded** — read-only, requires Premium license, high latency
- ❌ **Canvas App sub-grid** — works only for simple cases, not on model-driven forms

### Solution

The **GVV Gantt Date Range** PCF component renders an interactive Gantt chart directly on a model-driven app subgrid or as a standalone view, reading Start Date and End Date columns from a Dataverse dataset and rendering color-coded timeline bars.

### Real-World Use Cases

| Scenario | Entity | Use |
|----------|--------|-----|
| **Project Scheduling** | Custom `gvv_projecttask` | View all tasks on a project with durations |
| **Campaign Planning** | `Campaign Activity` | Visualize marketing campaign timelines |
| **Resource Allocation** | `Bookable Resource Booking` (Field Service) | See technician schedules |
| **Contract Milestones** | Custom `gvv_milestone` | Track contract delivery dates |
| **Employee Onboarding** | Custom `gvv_onboardingactivity` | Visualize onboarding steps |
| **Sprint Planning** | Custom `gvv_userstory` | Scrum/Kanban timeline view |

---

## 🏗️ Architecture & How It Works

```
Dataverse Dataset (records with start/end dates)
           ↓
  context.parameters.dataSet.sortedRecordIds
  + context.parameters.dataSet.records[id]
           ↓
  Calculate total date range (minDate → maxDate)
           ↓
  For each record:
    barLeft% = (startOffset / totalDays) × 100
    barWidth% = (duration / totalDays) × 100
           ↓
  Render divs with position:absolute in flex timeline
           ↓
  Today-line overlaid at current date position
  + Tooltips on hover
```

### Technical Design

1. **Component Type**: `StandardControl<IInputs, IOutputs>` — Field component (demo mode with sample data; extend to dataset for full implementation)
2. **Rendering**: Pure CSS + DOM — no Canvas, no SVG, no external chart library
3. **Today line**: Calculated dynamically from `new Date()`
4. **Tooltips**: Fixed-position div following mouse cursor
5. **Colors**: 8-color rotating palette for visual distinction
6. **Responsive**: Horizontal scroll on narrow containers, percentage-based widths

### Extending to Dataset Mode
To wire to real Dataverse records, modify `updateView()`:
```typescript
public updateView(context: ComponentFramework.Context<IInputs>): void {
  const dataset = context.parameters.dataSet;
  const tasks = dataset.sortedRecordIds.map(id => {
    const record = dataset.records[id];
    return {
      name: record.getFormattedValue("gvv_taskname"),
      start: new Date(record.getValue("gvv_startdate") as string),
      end: new Date(record.getValue("gvv_enddate") as string),
      status: record.getFormattedValue("gvv_status")
    };
  });
  // Re-render chart with real tasks
}
```

---

## ✅ Pros & Cons

### Pros
| Feature | Description |
|---------|-------------|
| 📅 **Visual timeline** | Clear date-range visualization beats any table view |
| 🔴 **Today marker** | Red "Today" line shows current position instantly |
| 💬 **Hover tooltips** | Task name, start/end dates, duration, status |
| 🎨 **Color-coded bars** | Auto-assigns distinct colors to each task |
| ⚡ **Zero chart library** | No D3.js, no Chart.js — pure DOM, tiny bundle |
| 📱 **Scrollable** | Horizontal scroll for wide date ranges on small screens |

### Cons
| Limitation | Workaround |
|------------|------------|
| 🔗 **Demo data in v1** | Extend `updateView()` with real dataset binding |
| 📏 **Fixed height bars** | Adjust bar height in CSS |
| 🔍 **No zoom** | Month granularity only — extend for week/day view |
| 📤 **No export** | Add PNG export via `canvas.toDataURL()` |
| 📱 **Not touch-draggable** | Task dragging would require additional event handling |

---

## ⚖️ PCF vs Alternatives

| Approach | License Cost | Embedded in CRM | Real-time | Interactivity |
|----------|-------------|-----------------|-----------|---------------|
| **PCF Gantt (this)** | Free | ✅ Native | ✅ | ✅ Hover |
| Power BI Embedded | $$ Premium | ✅ (iframe) | ⚠️ Refresh lag | ❌ Read-only |
| Microsoft Project | $$$$ | ❌ Separate tool | ❌ Export/Import | ✅ Full |
| Planner integration | Free | ⚠️ Limited | ✅ | ✅ |
| Custom Canvas App | Free | ✅ (embedded) | ✅ | ✅ |
| D3.js Web Resource | Free (effort) | ✅ | ✅ | ✅ Complex |

### PCF vs D3.js Web Resource:
- **D3.js** gives more flexibility but requires steep learning curve and complex DOM manipulation
- **PCF** is TypeScript-typed, lifecycle-managed, solution-packaged, and deployable without touching form scripts
- This PCF component achieves Gantt rendering without any chart library — keeping bundle size minimal

---

## 📦 Installation & Deployment

### Prerequisites
- A custom entity with `Date and Time` fields (e.g., `gvv_startdate`, `gvv_enddate`, `gvv_taskname`)

### Import Solution
1. Download `GVVGanttDateRange_1_0_0_0.zip` from `Solution/bin/Debug/`
2. [make.powerapps.com](https://make.powerapps.com) → **Solutions** → **Import**

### Recommended Entity Setup
```
Table: gvv_projecttask
Fields:
  gvv_taskname       (Single Line Text, required)
  gvv_startdate      (Date and Time)
  gvv_enddate        (Date and Time)
  gvv_status         (Choice: Not Started / In Progress / Completed)
  gvv_project        (Lookup to gvv_project)
```

### Add to a View/Subgrid
1. On a Project form, add a **subgrid** for the Tasks entity
2. In the subgrid properties → **Controls** → **+ Add control** → **GanttDateRange (GVV)**
3. Map the relevant columns
4. Save & Publish

---

## ⚙️ Configuration Properties

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `dataSet` | Dataset | ✅ | The subgrid/view dataset containing task records |

---

## 🛠️ Local Development

```bash
git clone https://github.com/GopuVishnuVardhan/pcf-gantt-daterange.git
cd pcf-gantt-daterange
npm install
npm start    # Opens dev harness with sample data
npm run build
```

---

## 🔮 Future Enhancements (Roadmap)

- [ ] Week/Day zoom levels
- [ ] Drag-to-reschedule with Dataverse write-back
- [ ] Dependencies (task-to-task arrows)
- [ ] Progress % overlay on bars
- [ ] Critical path highlighting
- [ ] PNG/SVG export

---

## 📋 Changelog

| Version | Date | Notes |
|---------|------|-------|
| 1.0.0 | 2026-06-22 | Initial release — 7-task Gantt with today line, tooltips, color coding |

---

## 👨‍💻 Author

**Gopu Vishnu Vardhan** · [@GopuVishnuVardhan](https://github.com/GopuVishnuVardhan)

*Built with ❤️ using Microsoft PowerApps Component Framework*
