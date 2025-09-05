import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { getRooms, updateRoomAvailability, Room } from "@/lib/api";
import { Bed, Search, Users, DollarSign, Home } from "lucide-react";

const Rooms = () => {
  const { hotelId } = useAuth();
  const { toast } = useToast();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [updatingRooms, setUpdatingRooms] = useState<Set<number>>(new Set());

  useEffect(() => {
    const fetchRooms = async () => {
      if (!hotelId) return;

      try {
        setIsLoading(true);
        const response = await getRooms(hotelId, currentPage);
        setRooms(response.data || []);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to fetch rooms",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchRooms();
  }, [hotelId, currentPage, toast]);

  const handleAvailabilityToggle = async (roomId: number, newStatus: boolean) => {
    setUpdatingRooms(prev => new Set(prev).add(roomId));
    
    try {
      await updateRoomAvailability(roomId, newStatus);
      setRooms(prevRooms => 
        prevRooms.map(room => 
          room.id === roomId 
            ? { ...room, isAvailable: newStatus }
            : room
        )
      );
      toast({
        title: "Success",
        description: `Room availability updated to ${newStatus ? "Available" : "Unavailable"}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update room availability",
        variant: "destructive",
      });
    } finally {
      setUpdatingRooms(prev => {
        const newSet = new Set(prev);
        newSet.delete(roomId);
        return newSet;
      });
    }
  };

  const filteredRooms = rooms.filter((room) => {
    return (
      room.roomType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.bedType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.id.toString().includes(searchTerm)
    );
  });

  const totalRooms = filteredRooms.length;
  const availableRooms = filteredRooms.filter(room => room.isAvailable).length;
  const totalRevenue = filteredRooms.reduce((sum, room) => sum + (room.pricePerNight * room.availableRooms), 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Rooms</h1>
          <p className="text-muted-foreground">Manage all hotel rooms and availability</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Rooms</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRooms}</div>
            <p className="text-xs text-muted-foreground">All room types</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Rooms</CardTitle>
            <Bed className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availableRooms}</div>
            <p className="text-xs text-muted-foreground">
              {totalRooms > 0 ? Math.round((availableRooms / totalRooms) * 100) : 0}% of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Capacity</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredRooms.reduce((sum, room) => sum + room.availableRooms, 0)}
            </div>
            <p className="text-xs text-muted-foreground">Available units</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Potential Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Per night (full occupancy)</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Rooms
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by room type, bed type, or room ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRooms.length === 0 ? (
          <div className="col-span-full text-center py-8">
            <p className="text-muted-foreground">No rooms found</p>
          </div>
        ) : (
          filteredRooms.map((room) => (
            <Card key={room.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{room.roomType}</CardTitle>
                  <Badge variant={room.isAvailable ? "default" : "destructive"}>
                    {room.isAvailable ? "Available" : "Unavailable"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">Room ID: {room.id}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Price per night:</span>
                    <p className="text-lg font-bold text-primary">₹{room.pricePerNight.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="font-medium">Available units:</span>
                    <p className="text-lg font-bold">{room.availableRooms}</p>
                  </div>
                  <div>
                    <span className="font-medium">Bed type:</span>
                    <p>{room.bedType}</p>
                  </div>
                  <div>
                    <span className="font-medium">Status:</span>
                    <p className={room.isAvailable ? "text-success" : "text-destructive"}>
                      {room.isAvailable ? "Active" : "Inactive"}
                    </p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Room Availability:</span>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={room.isAvailable}
                        onCheckedChange={(checked) => handleAvailabilityToggle(room.id, checked)}
                        disabled={updatingRooms.has(room.id)}
                      />
                      {updatingRooms.has(room.id) && (
                        <LoadingSpinner size="sm" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground">
                  Potential daily revenue: ₹{(room.pricePerNight * room.availableRooms).toLocaleString()}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Pagination */}
      {filteredRooms.length > 0 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
            disabled={currentPage === 0}
          >
            Previous
          </Button>
          <span className="px-4 py-2 text-sm">
            Page {currentPage + 1}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={filteredRooms.length < 10}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default Rooms;