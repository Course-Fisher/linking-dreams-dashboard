export interface IEnrollment {
	id: string;
	status: string;
	pricePaid: string;
	student: {
		id: string;
		name: string;
		email: string;
	};
	enrolledAt: string;
	completedAt: string;
}
