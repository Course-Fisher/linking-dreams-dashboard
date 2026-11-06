export const customerCareKeys = {
	all: ["admin", "customer-care"] as const,
	lists: () => [...customerCareKeys.all, "list"] as const,
	list: (params?: Record<string, unknown>) =>
		[...customerCareKeys.lists(), params] as const,
};

export const CUSTOMER_CARE_CHANNELS = [
	{ value: "phone", label: "Phone" },
	{ value: "email", label: "Email" },
	{ value: "whatsapp", label: "WhatsApp" },
	{ value: "viber", label: "Viber" },
	{ value: "messenger", label: "Messenger" },
	{ value: "telegram", label: "Telegram" },
	{ value: "other", label: "Other" },
] as const;

export const channelLabel = (channel: string) =>
	CUSTOMER_CARE_CHANNELS.find((c) => c.value === channel)?.label ?? channel;
