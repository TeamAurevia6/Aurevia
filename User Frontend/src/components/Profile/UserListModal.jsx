import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, User } from 'lucide-react';
import api from '../../services/api';

export default function UserListModal({ isOpen, onClose, userId, type = 'followers', addToast }) {
	const navigate = useNavigate();
	const [users, setUsers] = useState([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchUsers = async () => {
			if (!isOpen || !userId) return;
			setLoading(true);
			try {
				const endpoint = `/api/users/${type}/${userId}`;
				const res = await api.get(endpoint);
				setUsers(res.data || []);
			} catch (err) {
				console.error(`Error fetching ${type}:`, err);
				addToast?.(`Failed to load ${type} list`, 'error');
			} finally {
				setLoading(false);
			}
		};

		fetchUsers();
	}, [isOpen, userId, type]);

	if (!isOpen) return null;

	const handleUserClick = (targetId) => {
		navigate(`/profile/${targetId}`);
		onClose();
	};

	return (
		<div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-in fade-in duration-200">
			<div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[75vh] overflow-hidden animate-in zoom-in-95 duration-200">
				
				{/* Header */}
				<div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 shrink-0">
					<h3 className="text-base font-bold text-gray-900 capitalize">
						{type === 'connections' ? 'Connections' : type === 'followers' ? 'Followers' : 'Following'}
					</h3>
					<button
						onClick={onClose}
						className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
					>
						<X className="size-5" />
					</button>
				</div>

				{/* Body Content */}
				<div className="flex-1 overflow-y-auto p-5">
					{loading ? (
						<div className="space-y-3 py-4">
							{[1, 2, 3].map(i => (
								<div key={i} className="flex items-center gap-3 animate-pulse">
									<div className="w-10 h-10 rounded-full bg-gray-200" />
									<div className="flex-1 space-y-1.5">
										<div className="h-3.5 bg-gray-200 rounded-sm w-1/3" />
										<div className="h-3 bg-gray-100 rounded-sm w-1/2" />
									</div>
								</div>
							))}
						</div>
					) : users.length === 0 ? (
						<div className="text-center py-12 text-gray-400">
							<User className="size-8 mx-auto mb-2 opacity-50" />
							<p className="text-sm">No users found in this list.</p>
						</div>
					) : (
						<div className="space-y-4">
							{users.map((item) => {
								const initials = item.name
									? item.name.split(' ').map((w) => w[0]).join('').slice(0, 2)
									: '?';
								return (
									<button
										key={item.id}
										onClick={() => handleUserClick(item.id)}
										className="w-full flex items-center gap-3 p-2 rounded-2xl border border-transparent hover:border-cyan-150 hover:bg-cyan-50/20 text-left transition-all duration-200 group cursor-pointer"
									>
										{item.avatar ? (
											<img
												src={item.avatar}
												alt={item.name}
												className="w-11 h-11 rounded-full object-cover ring-2 ring-gray-100 shrink-0 group-hover:scale-102 transition-transform"
											/>
										) : (
											<div className="w-11 h-11 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm ring-2 ring-gray-100 shrink-0">
												{initials}
											</div>
										)}
										
										<div className="min-w-0 flex-1">
											<p className="text-sm font-bold text-gray-900 group-hover:text-cyan-700 transition-colors truncate">
												{item.name}
											</p>
											<p className="text-xs text-gray-500 capitalize truncate mt-0.5">
												{item.role || 'Member'}
											</p>
											{item.designation && (
												<p className="text-[10px] text-gray-400 truncate">
													{item.designation}
												</p>
											)}
										</div>
									</button>
								);
							})}
						</div>
					)}
				</div>

				{/* Footer */}
				<div className="px-6 py-3 border-t border-gray-100 flex justify-end bg-gray-50/50 shrink-0">
					<button
						type="button"
						onClick={onClose}
						className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-semibold rounded-xl cursor-pointer"
					>
						Close
					</button>
				</div>

			</div>
		</div>
	);
}
