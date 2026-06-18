import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { mockUsers } from '../../../mock/mockUsers';

// Utility to read cookies in ES Modules / Frontend
const getCookie = (name) => {
	const value = `; ${document.cookie}`;
	const parts = value.split(`; ${name}=`);
	if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
	return null;
};

// Utility to set cookies in ES Modules / Frontend
const setCookie = (name, value) => {
	document.cookie = `${name}=${encodeURIComponent(JSON.stringify(value))}; path=/; max-age=31536000`;
};

// Retrieve existing admin users from local storage
const getExistingUsers = () => {
	const stored = localStorage.getItem('aurevia_admin_users');
	if (!stored) {
		localStorage.setItem('aurevia_admin_users', JSON.stringify(mockUsers));
		return mockUsers;
	}
	try {
		return JSON.parse(stored);
	} catch (e) {
		return mockUsers;
	}
};

// Normalize key names from parsed objects to support flexible column headers
const normalizeHeaders = (row) => {
	const normalized = {};
	Object.keys(row).forEach((key) => {
		const normKey = key.trim().toLowerCase().replace(/[\s_-]/g, '');
		if (normKey === 'uniqueid' || normKey === 'id') normalized.uniqueId = String(row[key] || '').trim();
		else if (normKey === 'name' || normKey === 'fullname') normalized.name = String(row[key] || '').trim();
		else if (normKey === 'role') normalized.role = String(row[key] || '').trim();
		else if (normKey === 'department' || normKey === 'dept') normalized.department = String(row[key] || '').trim();
		else if (normKey === 'email' || normKey === 'emailaddress') normalized.email = String(row[key] || '').trim();
		else if (normKey === 'password') normalized.password = String(row[key] || '').trim();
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
						const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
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
	 * Performs validation rules on parsed data rows
	 */
	validateData(rawData) {
		const errors = [];
		const validRows = [];
		const existingUsers = getExistingUsers();
		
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
			// Check database duplicates
			const isDuplicateDbId = existingUsers.some(u => u.id.toString() === normRow.uniqueId.toString());
			if (isDuplicateDbId) {
				errors.push({ row: rowNumber, error: `Duplicate Unique ID detected: ${normRow.uniqueId} already exists in DB` });
				return;
			}
			// Check file duplicates
			if (seenUniqueIds.has(normRow.uniqueId)) {
				errors.push({ row: rowNumber, error: `Duplicate Unique ID in uploaded file: ${normRow.uniqueId} at row ${rowNumber}` });
				return;
			}

			// 6. Email uniqueness
			// Check database duplicates
			const isDuplicateDbEmail = existingUsers.some(u => u.email.toLowerCase() === normRow.email.toLowerCase());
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
			seenUniqueIds.add(normRow.uniqueId);
			seenEmails.add(normRow.email.toLowerCase());

			// If we passed all checks, the row is valid. Format it for integration.
			validRows.push({
				id: normRow.uniqueId,
				uniqueId: normRow.uniqueId,
				name: normRow.name,
				email: normRow.email,
				password: normRow.password,
				role: roleLower,
				department: normRow.department,
				batch: normRow.batch,
				avatar: `https://i.pravatar.cc/150?u=${encodeURIComponent(normRow.email)}`,
				warningCount: 0,
				suspendedUntil: null,
				blockedUntil: null,
				isBanned: false,
				isDeleted: false,
				reportCount: 0,
				isOnline: false,
				createdAt: new Date().toISOString()
			});
		});

		return { errors, validRows };
	},

	/**
	 * Persists successfully validated rows in localStorage and cookies for cross-frontend sync
	 */
	saveUsers(usersToSave) {
		if (!usersToSave || usersToSave.length === 0) return;

		// 1. Save to Admin's local storage database
		const existingUsers = getExistingUsers();
		const updatedUsers = [...existingUsers];
		
		usersToSave.forEach(uu => {
			if (!updatedUsers.some(u => u.id.toString() === uu.id.toString() || u.email === uu.email)) {
				updatedUsers.push(uu);
			}
		});
		
		localStorage.setItem('aurevia_admin_users', JSON.stringify(updatedUsers));

		// 2. Save to User Frontend sync cookie
		let syncedUsers = [];
		try {
			const existingCookie = getCookie('aurevia_uploaded_users_sync');
			if (existingCookie) {
				syncedUsers = JSON.parse(existingCookie);
			}
		} catch (e) {
			syncedUsers = [];
		}

		usersToSave.forEach(uu => {
			if (!syncedUsers.some(u => u.id.toString() === uu.id.toString() || u.email === uu.email)) {
				syncedUsers.push(uu);
			}
		});

		// Set the sync cookie across localhost ports
		setCookie('aurevia_uploaded_users_sync', syncedUsers);

		// 3. Dispatch global sync event to update contexts
		window.dispatchEvent(new Event('aurevia_moderation_change'));
	}
};
