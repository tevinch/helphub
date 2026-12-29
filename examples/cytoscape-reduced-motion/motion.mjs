// Pass a MediaQueryList, or leave it out to keep the caller's settings.
export function graphMotion(preference) {
  return {
    layout(options) {
      return preference?.matches ? {...options, animate: false} : {...options};
    },

    animate(target, properties, options) {
      // The optional second argument to target.animate() wins over properties.
      if (preference?.matches) {
        return target.animate(properties, {...options, duration: 0});
      }
      return target.animate(properties, options);
    }
  };
}
