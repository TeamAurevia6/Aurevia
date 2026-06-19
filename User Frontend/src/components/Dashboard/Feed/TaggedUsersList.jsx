import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserById } from '../../../utils/selectors';

export default function TaggedUsersList({ post }) {
	const navigate = useNavigate();
	
	const getTaggedUsers = () => {
		const list = [];
		
		// 1. From taggedUsers (objects)
		if (post.taggedUsers && Array.isArray(post.taggedUsers)) {
			post.taggedUsers.forEach(u => {
				if (u && u.id && u.name) {
					if (!list.some(item => item.id.toString() === u.id.toString())) {
						list.push({ id: u.id, name: u.name });
					}
				}
			});
		}
		
		// 2. From tags (IDs)
		if (post.tags && Array.isArray(post.tags)) {
			post.tags.forEach(tagId => {
				if (tagId) {
					const u = getUserById(tagId);
					if (u && u.id && u.name) {
						if (!list.some(item => item.id.toString() === u.id.toString())) {
							list.push({ id: u.id, name: u.name });
						}
					}
				}
			});
		}
		
		return list;
	};

	const taggedList = getTaggedUsers();

	if (taggedList.length === 0) return null;

	return (
		<div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-gray-500 font-medium">
			<span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md text-[10px] font-bold border border-gray-200/50">
				Tagged
			</span>
			{taggedList.map((u, index) => (
				<span key={u.id} className="flex items-center">
					<button
						onClick={(e) => {
							e.stopPropagation();
							navigate(`/profile/${u.id}`);
						}}
						className="text-cyan-600 hover:text-cyan-700 hover:underline font-semibold cursor-pointer"
					>
						{u.name}
					</button>
					{index < taggedList.length - 1 && <span className="text-gray-400 ml-1">,</span>}
				</span>
			))}
		</div>
	);
}
