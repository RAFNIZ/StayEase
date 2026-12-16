# Class Diagram StayEase

```mermaid
classDiagram
    class Room {
        <<abstract>>
        -string _name
        -string _img
        -string _cap
        -number _price
        -string _size
        +name: string
        +img: string
        +cap: string
        +price: number
        +size: string
        +getAmenities() string[]
        +am: string[]
    }

    class DeluxeRoom {
        +getAmenities() string[]
    }

    class ExecutiveSuite {
        +getAmenities() string[]
    }

    class FamilyRoom {
        +getAmenities() string[]
    }

    class Booking {
        -Room room
        -number nights
        -string guestName
        +subtotal: number
        +serviceCharge: number
        +tax: number
        +total: number
        +guest: string
        +selectedRoom: Room
        +totalNights: number
    }

    Room <|-- DeluxeRoom
    Room <|-- ExecutiveSuite
    Room <|-- FamilyRoom
    Booking --> Room : menggunakan
