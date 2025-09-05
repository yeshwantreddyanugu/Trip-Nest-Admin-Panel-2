import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { getHotelDetails, updateHotelAvailability, Hotel } from "@/lib/api";
import { MapPin, Star, DollarSign, Users, Bed, Calendar } from "lucide-react";

const Dashboard = () => {
  const { hotelId } = useAuth();
  const { toast } = useToast();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingAvailability, setIsUpdatingAvailability] = useState(false);

  useEffect(() => {
    const fetchHotelDetails = async () => {
      if (!hotelId) return;

      try {
        const response = await getHotelDetails(hotelId);
        setHotel(response.data);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to fetch hotel details",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchHotelDetails();
  }, [hotelId, toast]);

  const handleAvailabilityToggle = async (newStatus: boolean) => {
    if (!hotel || !hotelId) return;

    setIsUpdatingAvailability(true);
    try {
      await updateHotelAvailability(hotelId, newStatus);
      setHotel({ ...hotel, status: newStatus ? "Available" : "Unavailable" });
      toast({
        title: "Success",
        description: `Hotel availability updated to ${newStatus ? "Available" : "Unavailable"}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update hotel availability",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingAvailability(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Hotel details not found</p>
      </div>
    );
  }

  const isAvailable = hotel.status === "Available";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{hotel.name}</h1>
          <p className="text-muted-foreground flex items-center gap-1 mt-1">
            <MapPin className="h-4 w-4" />
            {hotel.address}, {hotel.city}, {hotel.state}, {hotel.country}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Hotel Availability:</span>
            <Switch
              checked={isAvailable}
              onCheckedChange={handleAvailabilityToggle}
              disabled={isUpdatingAvailability}
            />
            <span className="text-sm text-muted-foreground">
              {isAvailable ? "Available" : "Unavailable"}
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hotel Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{hotel.rating}/5</div>
            <div className="flex items-center gap-1 mt-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.floor(hotel.rating)
                      ? "text-yellow-400 fill-current"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{hotel.revenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total earnings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hotel Status</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  isAvailable
                    ? "bg-success/20 text-success"
                    : "bg-destructive/20 text-destructive"
                }`}
              >
                {hotel.status}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Current operational status</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hotel ID</CardTitle>
            <Bed className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{hotel.id}</div>
            <p className="text-xs text-muted-foreground">System identifier</p>
          </CardContent>
        </Card>
      </div>

      {/* Hotel Information Card */}
      <Card>
        <CardHeader>
          <CardTitle>Hotel Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Full Address</label>
              <p className="text-sm mt-1">{hotel.address}, {hotel.city}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">State & Country</label>
              <p className="text-sm mt-1">{hotel.state}, {hotel.country}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Rating</label>
              <p className="text-sm mt-1">{hotel.rating} out of 5 stars</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Total Revenue</label>
              <p className="text-sm mt-1">₹{hotel.revenue.toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button variant="outline" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              View Bookings
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Bed className="h-4 w-4" />
              Manage Rooms
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Customer Reports
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;