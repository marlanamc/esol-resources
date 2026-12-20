"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { StudentCourseMapWeek } from "@/lib/course-map-week";
import styles from "./CourseMapWeeksGrid.module.css";

export interface WeeksGridStudent {
    id: string;
    name: string;
    weeks: StudentCourseMapWeek[];
}

type Selected = { studentId: string; week: number } | null;

/**
 * Teacher view: students down the side, course-map weeks across the top.
 * A cell is done when every required item in that week is done, using the
 * same completion test as the student's own map.
 */
export function CourseMapWeeksGrid({ students }: { students: WeeksGridStudent[] }) {
    const [selected, setSelected] = useState<Selected>(null);

    const weekTitles = new Map<number, string>();
    for (const student of students) for (const week of student.weeks) weekTitles.set(week.number, week.title);
    const weekNumbers = [...weekTitles.keys()].sort((a, b) => a - b);
    const sorted = [...students].sort((a, b) => a.name.localeCompare(b.name));
    const byStudent = new Map(sorted.map((s) => [s.id, new Map(s.weeks.map((w) => [w.number, w]))]));

    const doneCount = (weekNumber: number) =>
        sorted.filter((s) => {
            const w = byStudent.get(s.id)?.get(weekNumber);
            return w && w.total > 0 && w.done >= w.total;
        }).length;

    const selectedStudent = selected ? sorted.find((s) => s.id === selected.studentId) : null;
    const selectedWeek = selected ? byStudent.get(selected.studentId)?.get(selected.week) : null;

    if (weekNumbers.length === 0 || sorted.length === 0) return null;

    return (
        <section className={`workspace-panel ${styles.panel}`} aria-labelledby="weeks-grid-title">
            <div className={styles.header}>
                <h2 id="weeks-grid-title" className="font-display text-xl font-bold">
                    Course map weeks
                </h2>
                <p className="text-xs text-text-muted">
                    <span className={styles.legendDone} aria-hidden><Check size={12} strokeWidth={3} /></span> every
                    required item done · numbers show items done so far. Tap a box to see what is left.
                </p>
            </div>

            <div className={styles.scroll}>
                <table className={styles.table}>
                    <caption className="sr-only">Course map weeks finished by each student</caption>
                    <thead>
                        <tr>
                            <th scope="col" className={styles.nameHead}>Student</th>
                            {weekNumbers.map((n) => (
                                <th scope="col" key={n} className={styles.weekHead} title={weekTitles.get(n)}>
                                    <span className={styles.weekLabel}>W{n}</span>
                                    <span className={styles.weekCount}>{doneCount(n)}/{sorted.length}</span>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map((student) => (
                            <tr key={student.id}>
                                <th scope="row" className={styles.name}>{student.name}</th>
                                {weekNumbers.map((n) => {
                                    const week = byStudent.get(student.id)?.get(n);
                                    if (!week || week.total === 0) {
                                        return (
                                            <td key={n} className={styles.cell}>
                                                <span className={styles.empty} aria-label={`Week ${n}: no required work`}>–</span>
                                            </td>
                                        );
                                    }
                                    const complete = week.done >= week.total;
                                    const state = complete ? "done" : week.done > 0 ? "partial" : "none";
                                    const isSelected = selected?.studentId === student.id && selected.week === n;
                                    return (
                                        <td key={n} className={styles.cell}>
                                            <button
                                                type="button"
                                                className={styles.box}
                                                data-state={state}
                                                aria-pressed={isSelected}
                                                aria-label={`${student.name}, Week ${n}: ${complete ? "done" : `${week.done} of ${week.total} done`}`}
                                                onClick={() => setSelected(isSelected ? null : { studentId: student.id, week: n })}
                                            >
                                                {complete ? <Check size={16} strokeWidth={3} aria-hidden /> : `${week.done}/${week.total}`}
                                            </button>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className={styles.detail} role="status">
                {selectedStudent && selectedWeek ? (
                    <>
                        <p className="font-semibold">
                            {selectedStudent.name} · Week {selectedWeek.number}: {selectedWeek.title}
                        </p>
                        <p className="text-sm text-text-muted">
                            {selectedWeek.done} of {selectedWeek.total} required items done
                        </p>
                        {selectedWeek.left.length > 0 ? (
                            <ul className={styles.leftList}>
                                {selectedWeek.left.map((title, i) => <li key={`${title}-${i}`}>{title}</li>)}
                            </ul>
                        ) : (
                            <p className="text-sm">Everything in this week is done.</p>
                        )}
                    </>
                ) : (
                    <p className="text-sm text-text-muted">Tap a box to see which items a student still has left.</p>
                )}
            </div>
        </section>
    );
}
