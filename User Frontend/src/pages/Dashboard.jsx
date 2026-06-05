import { useState } from "react";

const Dashboard = () => {

    const [currentUser] = useState(() => {
            const token = localStorage.getItem('token');
            const userStr = localStorage.getItem('user');
            if (token && userStr) {
                try {
                    return JSON.parse(userStr);
                } catch {
                    return null;
                }
            }
            return null;
        });

  return (
		<div>
			{currentUser.name}
            <br />
			{currentUser.role}
		</div>
  );
}

export default Dashboard