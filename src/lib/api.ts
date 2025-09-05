const BASE_URL = "https://hbr.lytortech.com";

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  id: number;
  hotelIDValue: number;
  email: string;
  password: string;
  hotelName: string;
}

interface Hotel {
  id: number;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  rating: number;
  revenue: number;
  status: string;
}

interface Booking {
  bookingReference: string;
  userName: string;
  checkInDate: string;
  checkOutDate: string;
  bookingStatus: string;
  totalAmount: number;
  roomType: string;
}

interface Room {
  id: number;
  roomType: string;
  pricePerNight: number;
  availableRooms: number;
  bedType: string;
  isAvailable: boolean;
}

// Login API
export const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
  const params = new URLSearchParams({
    email: credentials.email,
    password: credentials.password,
  });
  
  const response = await fetch(`${BASE_URL}/api/property-login/login?${params}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
  });

  if (!response.ok) {
    throw new Error("Invalid email or password");
  }

  return response.json();
};

// Get Hotel Details
export const getHotelDetails = async (hotelId: number): Promise<{ success: boolean; message: string; data: Hotel }> => {
  const response = await fetch(`${BASE_URL}/api/v1/hotels/${hotelId}`, {
    headers: {
      "ngrok-skip-browser-warning": "true",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch hotel details");
  }

  return response.json();
};

// Get Bookings
export const getBookings = async (hotelId: number, page = 0, size = 10): Promise<{ content: Booking[] }> => {
  const response = await fetch(`${BASE_URL}/api/bookings/hotel/${hotelId}?page=${page}&size=${size}`, {
    headers: {
      "ngrok-skip-browser-warning": "true",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch bookings");
  }

  return response.json();
};

// Get Rooms
export const getRooms = async (hotelId: number, page = 0, size = 10): Promise<{ success: boolean; data: Room[] }> => {
  const response = await fetch(`${BASE_URL}/api/v1/rooms1/hotel/${hotelId}?page=${page}&size=${size}`, {
    headers: {
      "ngrok-skip-browser-warning": "true",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch rooms");
  }

  return response.json();
};

// Update Hotel Availability
export const updateHotelAvailability = async (hotelId: number, status: boolean): Promise<void> => {
  const response = await fetch(`${BASE_URL}/api/v1/hotels/${hotelId}/availability?status=${status}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to update hotel availability");
  }
};

// Update Room Availability
export const updateRoomAvailability = async (roomId: number, status: boolean): Promise<void> => {
  const response = await fetch(`${BASE_URL}/api/v1/rooms1/${roomId}/availability?status=${status}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to update room availability");
  }
};

export type { LoginRequest, LoginResponse, Hotel, Booking, Room };