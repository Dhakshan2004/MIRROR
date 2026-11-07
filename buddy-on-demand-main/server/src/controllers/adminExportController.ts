import type { NextFunction, Request, Response } from 'express';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { listAdminRegistrations } from '../services/adminRegistrationService.js';

const escapeCsvValue = (value: unknown) => {
  const text = String(value ?? '')
    .replace(/\r\n/g, ' ')
    .replace(/\n/g, ' ')
    .replace(/\r/g, ' ')
    .replace(/"/g, '""');

  return `"${text}"`;
};

const buildExportFilename = (type: 'excel' | 'pdf', event?: string, category?: string) => {
  const filter = [event, category].filter(Boolean).join('-').replace(/\s+/g, '-').toLowerCase() || 'all';
  return `mirror-2k26-${type}-${filter}`;
};

export const exportRegistrationsExcel = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const event = typeof req.query.event === 'string' ? req.query.event.trim() : undefined;
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : undefined;

    const registrations = await listAdminRegistrations({ event, category });

    const rows = registrations.map((registration) => ({
      registrationId: registration.registrationId,
      leadName: registration.leadParticipant.fullName,
      college: registration.leadParticipant.college,
      department: registration.leadParticipant.department,
      year: registration.leadParticipant.year,
      mobile: registration.leadParticipant.mobile,
      email: registration.leadParticipant.email ?? '',
      eventNames: registration.events.map((eventItem) => eventItem.eventName).join(' | '),
      teamNames: registration.events.map((eventItem) => eventItem.teamName).join(' | '),
      status: registration.status,
      utr: registration.payment.utrNumber,
      paymentStatus: registration.payment.status,
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(rows, {
      header: [
        'registrationId',
        'leadName',
        'college',
        'department',
        'year',
        'mobile',
        'email',
        'eventNames',
        'teamNames',
        'status',
        'utr',
        'paymentStatus',
      ],
    });

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Registrations');
    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${buildExportFilename('excel', event, category)}.xlsx"`);
    res.status(200).send(excelBuffer);
  } catch (error) {
    next(error);
  }
};

export const exportRegistrationsPdf = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const event = typeof req.query.event === 'string' ? req.query.event.trim() : undefined;
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : undefined;

    const registrations = await listAdminRegistrations({ event, category });

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    doc.setFillColor(18, 18, 18);
    doc.rect(0, 0, pageWidth, 35, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('MIRROR 2K26 Registrations', 14, 16);
    doc.setFontSize(10);
    doc.text(`Records: ${registrations.length} • Filter: ${category ?? 'All categories'} • ${event ?? 'All events'}`, 14, 25);

    doc.setTextColor(40, 40, 40);
    y = 45;

    registrations.slice(0, 18).forEach((registration) => {
      const eventNames = registration.events.map((entry) => entry.eventName).join(', ');
      const teamNames = registration.events.map((entry) => entry.teamName).join(', ');

      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setDrawColor(220, 220, 220);
      doc.roundedRect(12, y, pageWidth - 24, 34, 4, 4, 'S');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(`${registration.registrationId} • ${registration.status.toUpperCase()}`, 18, y + 8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`${registration.leadParticipant.fullName} | ${registration.leadParticipant.college}`, 18, y + 15);
      doc.text(`Mobile: ${registration.leadParticipant.mobile} | UTR: ${registration.payment.utrNumber}`, 18, y + 22);
      doc.text(`Events: ${eventNames || 'N/A'} | Teams: ${teamNames || 'N/A'}`, 18, y + 29);
      y += 40;
    });

    const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${buildExportFilename('pdf', event, category)}.pdf"`);
    res.status(200).send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};
