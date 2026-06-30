let screenTimer = null;

export const startScreenTimer = (
  minutes,
  navigation
) => {

  // Clear old timer
  if (screenTimer) {
    clearTimeout(screenTimer);
  }

  const milliseconds =
    minutes * 60 * 1000;

  screenTimer = setTimeout(() => {

    alert("Screen Time Finished");

    navigation.reset({
      index: 0,
      routes: [
        {
          name: "Login",
        },
      ],
    });

  }, milliseconds);
};

export const stopScreenTimer = () => {

  if (screenTimer) {
    clearTimeout(screenTimer);
  }

};