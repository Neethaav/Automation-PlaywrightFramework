import readXlsxFile, { type Row } from 'read-excel-file/node';
import path from 'path';
import type { LeadDetails } from '../pages/CreateLeadPage';

const requiredHeaders = ['first name', 'last name', 'company', 'phone', 'email', 'postal code'];

export class ExcelUtility {
  static async readLeadTestData(
    filePath = path.join(__dirname, '..', 'testdata', 'data-with-postal-code.xlsx'),
  ): Promise<LeadDetails[]> {
    const sheets = await readXlsxFile(filePath);

    const worksheet = sheets.find(({ sheet }) => sheet === 'Leads');
    if (!worksheet) {
      throw new Error('The lead test data workbook must contain a "Leads" worksheet.');
    }

    const columnIndexes = new Map<string, number>();
    const headerRow = worksheet.data[0] ?? [];
    headerRow.forEach((cell, columnIndex) => {
      const header = cellToText(cell).toLowerCase();
      if (header) {
        columnIndexes.set(header, columnIndex);
      }
    });

    const missingHeaders = requiredHeaders.filter((header) => !columnIndexes.has(header));
    if (missingHeaders.length > 0) {
      throw new Error(`The lead test data workbook is missing columns: ${missingHeaders.join(', ')}.`);
    }

    const readValue = (row: Row, header: string): string => {
      const columnIndex = columnIndexes.get(header);
      if (columnIndex === undefined) {
        throw new Error(`The lead test data workbook is missing the "${header}" column.`);
      }

      return cellToText(row[columnIndex]);
    };

    const leads: LeadDetails[] = [];
    for (let rowIndex = 1; rowIndex < worksheet.data.length; rowIndex += 1) {
      const row = worksheet.data[rowIndex];
      const lead: LeadDetails = {
        firstName: readValue(row, 'first name'),
        lastName: readValue(row, 'last name'),
        company: readValue(row, 'company'),
        phone: readValue(row, 'phone'),
        email: readValue(row, 'email'),
        postalCode: readValue(row, 'postal code'),
      };

      if (Object.values(lead).every((value) => value.length === 0)) {
        continue;
      }

      const emptyFields = Object.entries(lead)
        .filter(([, value]) => value.length === 0)
        .map(([field]) => field);
      if (emptyFields.length > 0) {
        throw new Error(`Lead test data row ${rowIndex + 1} is missing: ${emptyFields.join(', ')}.`);
      }

      leads.push(lead);
    }

    if (leads.length === 0) {
      throw new Error('The lead test data workbook contains no lead rows.');
    }

    return leads;
  }
}

function cellToText(value: Row[number] | undefined): string {
  return value === undefined || value === null ? '' : String(value).trim();
}
