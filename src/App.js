import React, { useEffect, useState, useRef } from "react";
      import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
      import { faLock, faLockOpen } from "@fortawesome/free-solid-svg-icons";
      import { useSpring, animated } from "react-spring";



      function App() {
        const [time, setTime] = useState("");
        const [date, setDate] = useState("");
        const [addedMinutes, setAddedMinutes] = useState(0);
        const [isCountingDown, setIsCountingDown] = useState(false);
        const [lastCameraClick, setLastCameraClick] = useState(0);
        const [shakeEnabled, setShakeEnabled] = useState(false);
        const [currentWallpaper, setCurrentWallpaper] = useState("wallpaper.jpeg");
        const [scrollLocked, setScrollLocked] = useState(false);
        const [imagesLoaded, setImagesLoaded] = useState(false);
        const scrollPositionRef = useRef(0);
        const shakeDebounceRef = useRef(false);

        // Preload images on component mount
        useEffect(() => {
          const imagesToPreload = [
            '/assets/images/wallpaper.jpeg',
            '/assets/images/wallpaper1.jpeg'
          ];

          const preloadImages = imagesToPreload.map((src) => {
            return new Promise((resolve, reject) => {
              const img = new Image();
              img.src = src;
              img.onload = resolve;
              img.onerror = reject;
            });
          });

          Promise.all(preloadImages)
            .then(() => {
              setImagesLoaded(true);
            })
            .catch((err) => {
              console.error('Error preloading images:', err);
              // Still set to true to show app even if preload fails
              setImagesLoaded(true);
            });
        }, []);

        const cameraSrc =
          "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABsAAAAVCAYAAAC33pUlAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAE1SURBVHgBvZWBcYMwDEVlJjAbuBvQDdoNskFYoRM0G/Q6AXQS2CDdgGxANlCl8pPjfIAVSPLudMaW0De2bBwZYGYvTSnmJ9wn51xN90LEjrxMRVvRL9JEbOMLK5BMGsQafgyN5r9lmTYLqo7j4dN7snOGeZoumDny7IYXWrF3qbxc7EVb6b+K/URx32IfmNAYf9mvFAeNRuwnD0VzYOwFnq/LhbE6yhEsYhVe3ov1E/49/A38BXJ2a8TeENPP+HXcI26JkFEC2ZtWmh3N7+3/7YK4RVJip1HCJXwUv0pMl08Tnck2qUAbxJRCrKb5Wet4K5MqKQWnC+SIOK2yLvJpv4C/S+QJ1nNWjSa34+FclVhiHasMOcxiShcJePSt92pYczeuJc/kfGiltfRYfqHz5P/Zs/gDMJjXekUq7nwAAAAASUVORK5CYII=";

        const flashlightSrc =
          "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAYCAYAAADOMhxqAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAADJSURBVHgBzVLBDcIwDHSiDhA2KBt0BEbpCHQCxASUDboB3QA2iZigYYJggxFRSCwjPpxktbHvYvsUA4gY4w4/PciYjTGDQXKLBw86rBv+2SsFQIKAcVHyA83fRT02tIND5aLssLK4OY10VJAn5j5sdRheGMWzm29gYisI+o9+dENCGDGm5NxJgjnJnTjXvnK2sFzq2C0vNgUBsNWuVCsKEGd4voCrRkALDtzhADVkLi0cMV+6NpKrXWzhS/y5IAi8co0fXY4RfsEdMar5Am6IFzcAAAAASUVORK5CYII=";

        const handleCameraClick = () => {
          const now = Date.now();
          const timeSinceLastClick = now - lastCameraClick;

          // Double click detection (within 300ms)
          if (timeSinceLastClick < 300 && timeSinceLastClick > 0) {
            // Double click - reset time
            setAddedMinutes(0);
            setIsCountingDown(false);
          } else {
            // Single click - add 10 minutes
            setAddedMinutes(prev => prev + 10);
            setIsCountingDown(false);
          }

          setLastCameraClick(now);
        };

        const handleFlashlightClick = () => {
          if (addedMinutes > 0) {
            // Start countdown after 5 seconds delay
            setTimeout(() => {
              setIsCountingDown(true);
            }, 5000);
          }
        };

        // Toggle scroll lock
        const toggleScrollLock = () => {
          if (!scrollLocked) {
            // Save current scroll position before locking
            scrollPositionRef.current = window.scrollY;
          }
          setScrollLocked(prev => !prev);
        };

        // Toggle shake detection on lock click
        const toggleShakeDetection = async () => {
          if (shakeEnabled) {
            // Turn off shake detection
            setShakeEnabled(false);
          } else {
            // Request permission and turn on shake detection
            if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
              try {
                const permission = await DeviceMotionEvent.requestPermission();
                if (permission === 'granted') {
                  setShakeEnabled(true);
                } else {
                  alert('Permission denied for motion detection');
                }
              } catch (error) {
                console.error('Error requesting device motion permission:', error);
                alert('Error requesting motion permission');
              }
            } else {
              // Non-iOS 13+ devices
              setShakeEnabled(true);
            }
          }
        };

        // Animation spring for lock icon
        const lockAnimation = useSpring({
          transform: shakeEnabled ? 'rotate(0deg) scale(1.1)' : 'rotate(0deg) scale(1.1)',
          opacity: shakeEnabled ? 0.8 : 1,
          config: { tension: 200, friction: 20 }
        });




        useEffect(() => {
          const updateDateTime = () => {
            const now = new Date();

            const options = { weekday: "long", month: "long", day: "numeric" };
            setDate(now.toLocaleDateString("en-US", options));

            let displayTime = new Date(now);
            displayTime.setMinutes(displayTime.getMinutes() + addedMinutes);

            setTime(
              displayTime.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })
            );
          };

          updateDateTime();
          const interval = setInterval(updateDateTime, 1000);
          return () => clearInterval(interval);
        }, [addedMinutes]);

        useEffect(() => {
          if (isCountingDown && addedMinutes > 0) {
            const countdown = setInterval(() => {
              setAddedMinutes(prev => {
                const newValue = prev - 1; // Decrement by 1 minute each second
                if (newValue <= 0) {
                  setIsCountingDown(false);
                  return 0;
                }
                return newValue;
              });
            }, 1000); // Countdown every second (1000ms)

            return () => clearInterval(countdown);
          }
        }, [isCountingDown, addedMinutes]);

        // Effect to handle scroll locking
        useEffect(() => {
          const preventScroll = (e) => {
            if (scrollLocked) {
              e.preventDefault();
            }
          };

          if (scrollLocked) {
            // Save the current scroll position
            const scrollY = scrollPositionRef.current;

            // Prevent scroll on touch devices
            document.body.style.overflow = 'hidden';
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.width = '100%';

            // Add touch event listeners to prevent scrolling
            document.addEventListener('touchmove', preventScroll, { passive: false });
            document.addEventListener('wheel', preventScroll, { passive: false });
          } else {
            // Get the saved scroll position
            const scrollY = scrollPositionRef.current;

            // Reset styles
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';

            // Restore scroll position
            window.scrollTo(0, scrollY);

            document.removeEventListener('touchmove', preventScroll);
            document.removeEventListener('wheel', preventScroll);
          }

          return () => {
            document.removeEventListener('touchmove', preventScroll);
            document.removeEventListener('wheel', preventScroll);
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';
          };
        }, [scrollLocked]);

        useEffect(() => {
          if (!shakeEnabled) return;

          // Shake detection
          let lastX = 0, lastY = 0, lastZ = 0;
          const shakeThreshold = 25; // Sensitivity threshold

          const handleMotion = (event) => {
            const { x, y, z } = event.accelerationIncludingGravity || {};

            if (x === null || y === null || z === null) return;

            const deltaX = Math.abs(x - lastX);
            const deltaY = Math.abs(y - lastY);
            const deltaZ = Math.abs(z - lastZ);

            if (deltaX > shakeThreshold || deltaY > shakeThreshold || deltaZ > shakeThreshold) {
              // Use ref to prevent multiple wallpaper changes
              if (!shakeDebounceRef.current) {
                shakeDebounceRef.current = true;

                // Toggle wallpaper
                setCurrentWallpaper(prev => 
                  prev === "wallpaper.jpeg" ? "wallpaper1.jpeg" : "wallpaper.jpeg"
                );

                // Reset debounce after 2 seconds
                setTimeout(() => {
                  shakeDebounceRef.current = false;
                }, 2000);
              }
            }

            lastX = x;
            lastY = y;
            lastZ = z;
          };

          window.addEventListener('devicemotion', handleMotion);

          return () => {
            window.removeEventListener('devicemotion', handleMotion);
          };
        }, [shakeEnabled]);

        // Show loading indicator if images are not yet loaded
        if (!imagesLoaded) {
          return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'black', color: 'white' }}>
              Loading images...
            </div>
          );
        }

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "center",
    height: "100vh",
    backgroundColor: "#000",
    backgroundImage: `url(/assets/images/${currentWallpaper})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    color: "#fff",
    textAlign: "center",
    paddingTop: "60px",
    position: "relative",
    touchAction: "manipulation",
    WebkitTouchCallout: "none",
    WebkitUserSelect: "none",
    userSelect: "none",
  },
  icon: {
    fontSize: "24px",
    color: "white",
    marginBottom: "16px",
  },
  date: {
    fontSize: "22px",
    fontWeight: "500",
  },
  time: {
    fontSize: "130px",
    fontWeight: "bold",
  },
  footerButtonLeft: {
    position: "absolute",
    bottom: "50px",
    left: "50%",
    transform: "translateX(-160px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "55px",
    height: "55px",
    borderRadius: "50%",
    background: "rgba(0, 0, 0, 0.4)",
    backdropFilter: "blur(10px)",
    cursor: "pointer",
  },
  footerButtonRight: {
    position: "absolute",
    bottom: "50px",
    left: "50%",
    transform: "translateX(105px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "55px",
    height: "55px",
    borderRadius: "50%",
    background: "rgba(0, 0, 0, 0.4)",
    backdropFilter: "blur(10px)",
    cursor: "pointer",
  },
  };

return (
  <div className="App" style={styles.container}>
    {/* Animated Lock Icon - Click to toggle shake detection */}
    <animated.div 
      style={{
        ...lockAnimation,
        cursor: "pointer",
        marginBottom: "16px"
      }} 
      onClick={toggleShakeDetection}
    >
      <FontAwesomeIcon 
        icon={shakeEnabled ? faLockOpen : faLock} 
        size="sm" 
        color="white"
      />
    </animated.div>

    {/* Date & Time */}
    <div 
      style={{
        ...styles.date,
        cursor: "pointer",
        padding: "8px 16px",
        borderRadius: "12px",
        background: scrollLocked ? "transparent" : "transparent",
        transition: "background 0.3s ease",
      }}
      onClick={toggleScrollLock}
    >
      {date}
    </div>
    <div style={styles.time}>{time}</div>

    {/* iOS-style Footer - Individual Containers */}
    <div 
      className="footer-button-left" 
      style={styles.footerButtonLeft}
      onClick={handleFlashlightClick}
    >
      <img
        src={flashlightSrc}
        alt="Flashlight icon"
        width={12}
        height={25}
      />
    </div>

    <div 
      className="footer-button-right" 
      style={styles.footerButtonRight}
      onClick={handleCameraClick}
    >
      <img src={cameraSrc} alt="Camera icon" width={24} height={19} />
    </div>

    </div>
);
}

export default App;
