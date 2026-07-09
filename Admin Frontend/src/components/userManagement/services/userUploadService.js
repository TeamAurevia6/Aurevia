import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import api from '../../../services/api';

// Normalize key names from parsed objects to support flexible column headers
const normalizeHeaders = (row) => {
	const normalized = {};
	const formatNumeric = (val) => {
		if (val === undefined || val === null) return '';
		let str = String(val).trim();
		// If it's a pure number and has 7 digits (truncated leading zero), pad to 8
		if (/^\d{7}$/.test(str)) {
			return '0' + str;
		}
		return str;
	};

	Object.keys(row).forEach((key) => {
		const normKey = key.trim().toLowerCase().replace(/[\s_-]/g, '');
		if (normKey === 'uniqueid' || normKey === 'id') normalized.uniqueId = formatNumeric(row[key]);
		else if (normKey === 'name' || normKey === 'fullname') normalized.name = String(row[key] || '').trim();
		else if (normKey === 'role') normalized.role = String(row[key] || '').trim();
		else if (normKey === 'department' || normKey === 'dept') normalized.department = String(row[key] || '').trim();
		else if (normKey === 'email' || normKey === 'emailaddress') normalized.email = String(row[key] || '').trim();
		else if (normKey === 'password') normalized.password = formatNumeric(row[key]);
		else if (normKey === 'batch') normalized.batch = String(row[key] || '').trim();
	});
	return normalized;
};

// Email validation helper
const isValidEmail = (email) => {
	const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return re.test(email);
};

export const userUploadService = {
	/**
	 * Parses JSON, CSV, or XLSX files into an array of objects
	 */
	parseFile(file) {
		return new Promise((resolve, reject) => {
			const extension = file.name.split('.').pop().toLowerCase();
			const reader = new FileReader();

			if (extension === 'json') {
				reader.onload = (e) => {
					try {
						const data = JSON.parse(e.target.result);
						resolve(Array.isArray(data) ? data : [data]);
					} catch (err) {
						reject(new Error('Invalid JSON format. Please verify the file syntax.'));
					}
				};
				reader.onerror = () => reject(new Error('Failed to read JSON file.'));
				reader.readAsText(file);
			} else if (extension === 'csv') {
				Papa.parse(file, {
					header: true,
					skipEmptyLines: true,
					complete: (results) => {
						resolve(results.data);
					},
					error: (err) => {
						reject(new Error(`CSV parsing error: ${err.message}`));
					}
				});
			} else if (extension === 'xlsx' || extension === 'xls') {
				reader.onload = (e) => {
					try {
						const data = new Uint8Array(e.target.result);
						const workbook = XLSX.read(data, { type: 'array' });
						const firstSheetName = workbook.SheetNames[0];
						const worksheet = workbook.Sheets[firstSheetName];
						// raw: false formatted string mode so sheetJS does its formatting representation
						const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '', raw: false });
						resolve(jsonData);
					} catch (err) {
						reject(new Error('Invalid Excel file format. Please verify.'));
					}
				};
				reader.onerror = () => reject(new Error('Failed to read Excel file.'));
				reader.readAsArrayBuffer(file);
			} else {
				reject(new Error(`Unsupported file type: .${extension}`));
			}
		});
	},

	/**
	 * Performs validation rules on parsed data rows against current database users
	 */
	validateData(rawData, existingDbUsers = []) {
		const errors = [];
		const validRows = [];
		
		// Set tracking to find duplicate uniqueIds and emails in the uploaded file itself
		const seenUniqueIds = new Set();
		const seenEmails = new Set();

		if (rawData.length === 0) {
			errors.push({ row: 0, error: 'The uploaded file is empty.' });
			return { errors, validRows };
		}

		// Perform schema/header validation by normalizing the first row
		const firstRowNorm = normalizeHeaders(rawData[0]);
		const requiredFields = ['uniqueId', 'name', 'role', 'department', 'email', 'password', 'batch'];
		const missingHeaders = requiredFields.filter(field => !firstRowNorm[field]);

		if (missingHeaders.length > 0) {
			missingHeaders.forEach(field => {
				const fieldLabel = field.charAt(0).toUpperCase() + field.slice(1);
				errors.push({ row: 'Header', error: `Missing ${fieldLabel} column` });
			});
			return { errors, validRows };
		}

		rawData.forEach((row, index) => {
			const rowNumber = index + 1;
			const normRow = normalizeHeaders(row);

			// 1. Validate required fields
			let hasMissingField = false;
			requiredFields.forEach(field => {
				if (!normRow[field] || normRow[field] === '') {
					const fieldLabel = field.charAt(0).toUpperCase() + field.slice(1);
					errors.push({ row: rowNumber, error: `Missing ${fieldLabel} at row ${rowNumber}` });
					hasMissingField = true;
				}
			});

			if (hasMissingField) {
				return; // Skip further checks for this row
			}

			// 2. Validate email structure
			if (!isValidEmail(normRow.email)) {
				errors.push({ row: rowNumber, error: `Invalid email at row ${rowNumber}: ${normRow.email}` });
				return;
			}

			// 3. Validate role
			const roleLower = normRow.role.toLowerCase();
			if (roleLower !== 'student' && roleLower !== 'alumni') {
				errors.push({ row: rowNumber, error: `Invalid Role at row ${rowNumber}: must be Student or Alumni` });
				return;
			}

			// 4. Validate password length
			if (normRow.password.length < 8) {
				errors.push({ row: rowNumber, error: `Password must be at least 8 characters at row ${rowNumber}` });
				return;
			}

			// 5. Unique ID uniqueness
			// Check database duplicates (uniqueId in DB corresponds to user's uniqueId)
			const isDuplicateDbId = existingDbUsers.some(u => 
				String(u.uniqueId || u.id || '').toLowerCase() === String(normRow.uniqueId).toLowerCase()
			);
			if (isDuplicateDbId) {
				errors.push({ row: rowNumber, error: `Duplicate Unique ID detected: ${normRow.uniqueId} already exists in DB` });
				return;
			}
			// Check file duplicates
			if (seenUniqueIds.has(normRow.uniqueId.toLowerCase())) {
				errors.push({ row: rowNumber, error: `Duplicate Unique ID in uploaded file: ${normRow.uniqueId} at row ${rowNumber}` });
				return;
			}

			// 6. Email uniqueness
			// Check database duplicates
			const isDuplicateDbEmail = existingDbUsers.some(u => 
				String(u.email || '').toLowerCase() === String(normRow.email).toLowerCase()
			);
			if (isDuplicateDbEmail) {
				errors.push({ row: rowNumber, error: `Duplicate Email found: ${normRow.email} already exists in DB` });
				return;
			}
			// Check file duplicates
			if (seenEmails.has(normRow.email.toLowerCase())) {
				errors.push({ row: rowNumber, error: `Duplicate Email in uploaded file: ${normRow.email} at row ${rowNumber}` });
				return;
			}

			// Add to seen trackers
			seenUniqueIds.add(normRow.uniqueId.toLowerCase());
			seenEmails.add(normRow.email.toLowerCase());

			// Add valid row
			validRows.push({
				uniqueId: normRow.uniqueId,
				name: normRow.name,
				email: normRow.email,
				password: normRow.password,
				role: roleLower,
				department: normRow.department,
				batch: normRow.batch
			});
		});

		return { errors, validRows };
	},

	/**
	 * Persists successfully validated rows in DB via REST API
	 */
	async saveUsers(usersToSave) {
		if (!usersToSave || usersToSave.length === 0) return;
		const res = await api.post('/admin/users/upload', usersToSave);
		
		// Dispatch global sync event to update contexts
		window.dispatchEvent(new Event('aurevia_moderation_change'));
		return res.data;
	}
};
