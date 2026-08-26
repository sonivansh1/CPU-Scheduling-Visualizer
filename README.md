# CPU Scheduling Visualizer

An interactive web-based simulator and visualizer for Operating System CPU scheduling algorithms. This application translates theoretical scheduling mathematics into real-time, animated Gantt charts and performance metrics.

**Live Demo:** `https://<your-username>.github.io/cpu-scheduling-visualizer/`

---

## Features

* **Interactive Process Input:** Add custom processes with Arrival Time (AT), Burst Time (BT), and Priority.
* **Core Algorithms Supported:**
  * First-Come, First-Served (FCFS)
  * Shortest Job First (SJF - Non-Preemptive)
  * Shortest Remaining Time First (SRTF / SJF Preemptive)
  * Round Robin (with configurable Time Quantum)
  * Priority Scheduling (Non-Preemptive)
* **Dynamic Gantt Chart:** Visual timeline displaying execution sequence, process switches, and CPU idle time.
* **Automatic Performance Metrics:** Instant calculation of Completion Time (CT), Turnaround Time (TAT), Waiting Time (WT), and overall system averages.
* **Responsive UI:** Fully client-side application built with responsive layouts.

---

## Formulas Used

$$\text{Turnaround Time (TAT)} = \text{Completion Time (CT)} - \text{Arrival Time (AT)}$$

$$\text{Waiting Time (WT)} = \text{Turnaround Time (TAT)} - \text{Burst Time (BT)}$$

---

## Tech Stack

* **Frontend:** HTML5, CSS3 / Tailwind CSS
* **Logic Engine:** Vanilla JavaScript (ES6+)
* **Hosting:** GitHub Pages

---

## Getting Started

1. Clone the repository:
   ```bash
   git clone [https://github.com/](https://github.com/)sonivansh1/cpu-scheduling-visualizer.git
