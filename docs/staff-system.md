
## attendance
```mermaid
sequenceDiagram
    autonumber
    participant Cafe as CafeService
    participant WM as WindowManager
    participant PetWin as Pet window
    participant Engine as Pet engine
    participant Render as RenderSystem

    Note over Cafe: onDuty starts empty
    Cafe->>Cafe: start() then 5s timer
    Cafe->>Cafe: attend(boss)
    Note over Cafe: boss appended to onDuty
    Cafe->>WM: onStaffAppeared(staff)
    WM->>PetWin: IPC cafe:staff-appeared
    PetWin->>PetWin: getPetConfig(petConfigId)
    PetWin->>Engine: addStaff(staff, petConfig)
    Engine->>Engine: new Pet(id = staff.id)
    Engine->>Render: addPet(pet)
    Render->>Render: mountPet + placePets
    Note over Render: sprite on the Pixi stage
```

## withdrawal
```mermaid
sequenceDiagram
    autonumber
    participant Cafe as CafeService
    participant WM as WindowManager
    participant PetWin as Pet window
    participant Engine as Pet engine
    participant Render as RenderSystem

    Cafe->>Cafe: withdraw(staffId)
    Note over Cafe: staff removed from onDuty
    Cafe->>WM: onStaffDisappeared(staff)
    WM->>PetWin: IPC cafe:staff-disappeared
    PetWin->>Engine: removeStaff(staff.id)
    Engine->>Render: removePet(petId)
    Render->>Render: destroy container + placePets
    Note over Render: that pet is gone from the stage
```

## lifecycle
```mermaid
stateDiagram-v2
    [*] --> OffDuty: cafe starts (onDuty = [])
    OffDuty --> OnDuty: attend()
    OnDuty --> Rendered: pet window addStaff / mountPet
    Rendered --> OffDuty: withdraw() then removePet
```