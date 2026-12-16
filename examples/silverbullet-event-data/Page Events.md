```space-lua
event.listen {
  name = "editor:pageLoaded",
  run = function(e)
    print("Data:", e.data)
    print("Current:", e.data[1], "Previous:", e.data[2])
  end
}
```
