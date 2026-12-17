using System;

namespace Example
{
    /// <summary>Maps text values to a storage format.</summary>
    [AttributeUsage(AttributeTargets.Parameter | AttributeTargets.ReturnValue)]
    public sealed class FormatAttribute : Attribute
    {
        /// <summary>Set the storage format.</summary>
        public FormatAttribute(string kind) { }
    }

    /// <summary>Indicates that the value is safe to display.</summary>
    [AttributeUsage(AttributeTargets.ReturnValue)]
    public sealed class DisplayAttribute : Attribute { }

    /// <summary>Build display names.</summary>
    public static class Names
    {
        /// <summary>Make a label from a name.</summary>
        /// <param name="name">The input text.</param>
        /// <param name="prefix">An optional prefix.</param>
        /// <returns>The completed label.</returns>
        [return: Format("output"), Display]
        public static string Label([Format("input")] string name, string prefix = "")
            => prefix + name;
    }
}
