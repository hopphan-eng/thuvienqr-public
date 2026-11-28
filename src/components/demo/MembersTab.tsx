import { useMemo, useState } from 'react';
import { GraduationCap, IdCard, QrCode, Search, Users } from 'lucide-react';
import {
  getCardHolderDetails,
  searchStudents,
  searchTeachers,
  type DemoDataset,
} from '../../demo';
import { CARD_STATUS_META, formatDateVi } from './demoLabels';

interface MembersTabProps {
  dataset: DemoDataset;
}

export function MembersTab({ dataset }: MembersTabProps) {
  const [memberType, setMemberType] = useState<'student' | 'teacher'>('student');
  const [query, setQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');

  const classes = useMemo(
    () => Array.from(new Set(dataset.students.map((s) => s.className))).sort(),
    [dataset.students],
  );

  const departments = useMemo(
    () => Array.from(new Set(dataset.teachers.map((t) => t.department))).sort(),
    [dataset.teachers],
  );

  const filteredStudents = useMemo(
    () =>
      searchStudents(dataset, {
        query,
        className: selectedClass === 'all' ? undefined : selectedClass,
      }),
    [dataset, query, selectedClass],
  );

  const filteredTeachers = useMemo(
    () =>
      searchTeachers(dataset, {
        query,
        department: selectedDepartment === 'all' ? undefined : selectedDepartment,
      }),
    [dataset, query, selectedDepartment],
  );

  const cardByHolderKey = useMemo(() => {
    const map = new Map<string, (typeof dataset.libraryCards)[number]>();
    for (const card of dataset.libraryCards) {
      map.set(`${card.holderType}:${card.holderId}`, card);
    }
    return map;
  }, [dataset.libraryCards]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản lý bạn đọc &amp; thẻ thư viện</h1>
          <p className="mt-1 text-sm text-slate-600">
            Tra cứu học sinh theo lớp, giáo viên theo tổ chuyên môn và kiểm tra trạng thái thẻ thư
            viện có mã QR.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-blue-200 bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setMemberType('student');
              setQuery('');
            }}
            className={[
              'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm',
              memberType === 'student'
                ? 'bg-blue-600 text-white'
                : 'text-slate-700 hover:bg-blue-50',
            ].join(' ')}
          >
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            Học sinh ({dataset.students.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setMemberType('teacher');
              setQuery('');
            }}
            className={[
              'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm',
              memberType === 'teacher'
                ? 'bg-blue-600 text-white'
                : 'text-slate-700 hover:bg-blue-50',
            ].join(' ')}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            Giáo viên ({dataset.teachers.length})
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs md:grid-cols-12">
        <div className="relative md:col-span-7">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              memberType === 'student'
                ? 'Tìm học sinh theo họ tên, mã HS, lớp...'
                : 'Tìm giáo viên theo họ tên, mã GV, tổ chuyên môn...'
            }
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="md:col-span-5">
          {memberType === 'student' ? (
            <select
              aria-label="Lọc học sinh theo lớp"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">Tất cả lớp ({classes.length} lớp)</option>
              {classes.map((cls) => (
                <option key={cls} value={cls}>
                  Lớp {cls}
                </option>
              ))}
            </select>
          ) : (
            <select
              aria-label="Lọc giáo viên theo tổ chuyên môn"
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">Tất cả tổ chuyên môn</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="py-2.5 pr-4">Bạn đọc</th>
                <th className="py-2.5 pr-4">
                  {memberType === 'student' ? 'Lớp / Khối' : 'Tổ chuyên môn'}
                </th>
                <th className="py-2.5 pr-4">Thẻ thư viện &amp; QR</th>
                <th className="py-2.5 pr-4">Đang mượn</th>
                <th className="py-2.5">Trạng thái thẻ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {memberType === 'student'
                ? filteredStudents.map((student) => {
                    const card = cardByHolderKey.get(`student:${student.id}`);
                    const details = card ? getCardHolderDetails(dataset, card.id) : null;
                    const cardMeta = card ? CARD_STATUS_META[card.status] : null;

                    return (
                      <tr key={student.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-slate-900">{student.fullName}</p>
                          <p className="font-mono text-xs text-slate-500">{student.studentCode}</p>
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-700">
                          Lớp <strong>{student.className}</strong> • Khối {student.grade}
                        </td>
                        <td className="py-3 pr-4">
                          {card ? (
                            <div className="text-xs">
                              <p className="flex items-center gap-1 font-mono font-semibold text-blue-700">
                                <IdCard className="h-3.5 w-3.5" aria-hidden="true" />
                                {card.cardCode}
                              </p>
                              <p className="flex items-center gap-1 font-mono text-[11px] text-slate-500">
                                <QrCode className="h-3 w-3" aria-hidden="true" />
                                {card.qrCode} • Hạn {formatDateVi(card.expiresAt)}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs italic text-slate-400">Chưa cấp thẻ</span>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-700">
                          {details ? (
                            <span>
                              <strong>{details.activeBorrowedItemCount}</strong> /{' '}
                              {details.card.maxBorrowLimit} cuốn
                              {details.overdueLoanCount > 0 && (
                                <span className="ml-1.5 rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700">
                                  {details.overdueLoanCount} quá hạn
                                </span>
                              )}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="py-3">
                          {cardMeta ? (
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cardMeta.badgeClass}`}
                            >
                              {cardMeta.label}
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-500">
                              Chưa có thẻ
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                : filteredTeachers.map((teacher) => {
                    const card = cardByHolderKey.get(`teacher:${teacher.id}`);
                    const details = card ? getCardHolderDetails(dataset, card.id) : null;
                    const cardMeta = card ? CARD_STATUS_META[card.status] : null;

                    return (
                      <tr key={teacher.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-slate-900">{teacher.fullName}</p>
                          <p className="font-mono text-xs text-slate-500">
                            {teacher.teacherCode} • {teacher.roleTitle}
                          </p>
                        </td>
                        <td className="py-3 pr-4 text-xs font-medium text-slate-700">
                          {teacher.department}
                        </td>
                        <td className="py-3 pr-4">
                          {card ? (
                            <div className="text-xs">
                              <p className="flex items-center gap-1 font-mono font-semibold text-blue-700">
                                <IdCard className="h-3.5 w-3.5" aria-hidden="true" />
                                {card.cardCode}
                              </p>
                              <p className="flex items-center gap-1 font-mono text-[11px] text-slate-500">
                                <QrCode className="h-3 w-3" aria-hidden="true" />
                                {card.qrCode} • Hạn {formatDateVi(card.expiresAt)}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs italic text-slate-400">Chưa cấp thẻ</span>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-700">
                          {details ? (
                            <span>
                              <strong>{details.activeBorrowedItemCount}</strong> /{' '}
                              {details.card.maxBorrowLimit} cuốn
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="py-3">
                          {cardMeta ? (
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cardMeta.badgeClass}`}
                            >
                              {cardMeta.label}
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-500">
                              Chưa có thẻ
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
