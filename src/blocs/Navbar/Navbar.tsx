import React, { useContext, useState, useEffect, useRef } from "react";
import NextLinkImport from "next/link";
import ImageImport from "next/image";
import Link from "../../components/Link";
import { LinkProps } from "../../components/Link/Link";

// Handle ESM/CJS interop for Next.js components    
const NextLink = (NextLinkImport as any).default || NextLinkImport;
const Image = (ImageImport as any).default || ImageImport;

export interface INavbarProps {
    type?: "primary" | "secondary" | "tertiary" | "danger" | "white";
    className?: string;
    NavItems: INavItemType[];
}

export interface INavItemBase {
    type: "link" | "dropdown" | "logo" | "custom";
    label: string; // Used as alt text for images
    position: "left" | "right" | "center";
}

export interface INavItemLink extends INavItemBase {
    type: "link";
    href: string;
    additionalProps?: LinkProps;
    additionalPropsMobile?: LinkProps;
}

export interface INavItemDropdown extends INavItemBase {
    type: "dropdown";
    items: INavItemLink[];
    imgSrc: string
}

export interface INavItemLogo extends INavItemBase {
    type: "logo";
    src: string;
    href?: string;
    allowed_display: ("mobile" | "mobile-outside" | "desktop")[];
    // @default 100
    height?: number;
    // @default 300
    width?: number;
    // @default 75
    quality?: number;
}

export interface INavItemCustom extends INavItemBase {
    type: "custom";
    component: React.FC;
}

export type INavItemType = INavItemLink | INavItemDropdown | INavItemLogo | INavItemCustom;

export interface INavLinkProps {
    config: INavItemLink;
    className?: string;
    wrapClassName?: string;
    view: "desktop" | "mobile";
}

const NavLink = (props: INavLinkProps) => {
    const additionalProps = props.view === "desktop" ? props.config.additionalProps : props.config.additionalPropsMobile;
    const { className, form, href, nowrap, size, style, text_style, ...linkProps } = additionalProps || {};
    const shouldNowrap = nowrap ?? true;

    return (
        <div className={`min-w-0 max-w-full ${(props.wrapClassName || "")} ${props.className || ""}`}>
            <Link
                nowrap={shouldNowrap}
                style={style ?? "text"}
                text_style={text_style ?? "bold"}
                size={size ?? "medium"}
                form={form ?? "underline-hover"}
                href={href ?? props.config.href}
                className={`${shouldNowrap ? "block min-w-0 max-w-full truncate" : "block min-w-0 max-w-full"} ${className || ""}`}
                {...linkProps}
            >{props.config.label}</Link>
        </div>
    );
}

export interface INavDropdownProps {
    config: INavItemDropdown;
    className?: string;
    wrapClassName?: string;
}

const NavItemDropdown = (props: INavDropdownProps) => {
    const [isDropdownHover, setIsDropdownHover] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    return (
        <div
            className={`min-w-0 max-w-full ${(props.wrapClassName || "")} `}
            ref={wrapperRef}
            onMouseEnter={() => setIsDropdownHover(true)}
            onMouseLeave={() => setIsDropdownHover(false)}
        >
            <div className="flex flex-row items-center cursor-pointer min-w-0 max-w-full" onClick={() => setIsDropdownHover(!isDropdownHover)}>
                <Link nowrap style="text" text_style="bold" size="medium" form="underline-hover" className="block min-w-0 max-w-full truncate">{props.config.label}</Link>
                <img src={props.config.imgSrc} alt="" className={(isDropdownHover ? "rotate-180 duration-300 ease-in-out" : "rotate-0 duration-300 ease-in-out") + " -translate-x-2 w-5 h-5 flex-shrink-0"}/>
            </div>
            <div className="relative">
                <ul className={(isDropdownHover ? "scale-y-100 opacity-100 z-[51]" : "scale-y-0 opacity-0") + " absolute left-1/2 -translate-x-1/2 z-20 bg-white shadow-lameduse-primary rounded-lg shadow-[0_1px_2px_0_rgb(0_0_0/0.05)] transition-all duration-300 ease-in-out origin-top w-max max-w-[calc(100vw-2rem)] overflow-hidden"}>
                    <div className="p-4 space-y-2 flex flex-col min-w-0 max-w-full">
                        {props.config.items.map((item, index) => {
                            return <NavLink key={index} config={item} className="p-2 w-full" view="desktop" />
                        })}
                    </div>
                </ul>
            </div>
        </div>
    );
}

export interface INavLogoProps {
    config: INavItemLogo;
    className?: string;
    wrapClassName?: string;
}

const NavItemLogo = (props: INavLogoProps) => {
    let height = props.config.height ?? 100;
    let width = props.config.width ?? 300;
    return (
        <div className={`${(props.wrapClassName || "")}`}>
            <NextLink href={props.config.href ?? "#"}>
                <Image src={props.config.src} alt={props.config.label} className={`w-[${width}px] h-[${height}px]`} height={height} width={width} quality={props.config.quality ?? 75} />
            </NextLink>
        </div>
    );
}

export interface INavCustomProps {
    config: INavItemCustom;
    wrapClassName?: string;
}

const NavItemCustom = (props: INavCustomProps) => {
    return (
        <div className={`${(props.wrapClassName || "")}`}>
            <props.config.component />
        </div>
    );
}

const Navbar = (props: INavbarProps) => {
    // default values
    props = { ...props }; // copy to avoid modifying the original object
    props.type = props.type || "primary";
    props.className = props.className || "";

    // classes
    let wrapClassName = "lg:px-0 p-2";

    // Is the navbar open
    const [isNavOpen, setIsNavOpen] = useState(false);
    return (
        <div className="w-full bg-white flex flex-row items-center justify-between min-w-0 relative z-50">
            {/* Desktop start Navbar */}
            <div className="hidden lg:flex flex-row items-center p-3 ml-6 min-w-0 flex-1 justify-start overflow-visible">
                {props.NavItems.filter((v) => v.position == "left").map((item, key) => {
                    switch (item.type) {
                        case "link":
                            return <NavLink key={key} config={item} wrapClassName={wrapClassName} view="desktop"/>;
                        case "dropdown":
                            return <NavItemDropdown key={key} config={item} wrapClassName={wrapClassName}/>;
                        case "logo":
                            return item.allowed_display.includes("desktop") && <NavItemLogo key={key} config={item} wrapClassName={wrapClassName} />;
                        case "custom":
                            return <NavItemCustom key={key} config={item} wrapClassName={wrapClassName} />;
                    }
                })
                }
            </div>
            {/* Mobile start Navbar */}
            <div className="flex lg:hidden flex-row items-center space-x-6 p-3 ml-6 min-w-0 flex-1 justify-start overflow-visible">
                {props.NavItems.filter((v) => v.position == "left").map((item, key) => {
                    switch (item.type) {
                        case "link":
                            return <NavLink key={key} config={item} wrapClassName={wrapClassName} view="mobile"/>;
                        case "dropdown":
                            return <NavItemDropdown key={key} config={item} wrapClassName={wrapClassName} />;
                        case "logo":
                            return item.allowed_display.includes("mobile-outside") && <NavItemLogo key={key} config={item} wrapClassName={wrapClassName} />;
                        case "custom":
                            return <NavItemCustom key={key} config={item} wrapClassName={wrapClassName} />;
                    }
                })
                }
            </div>
            {/* Mobile menu Navbar */}
            <section className="flex lg:hidden p-3 ml-auto justify-end flex-1 items-center mr-6">
                <div
                    className="space-y-2 cursor-pointer"
                    onClick={() => setIsNavOpen((prev) => !prev)}
                >
                    <span className="block h-0.5 w-8 bg-lameduse-primary"></span>
                    <span className="block h-0.5 w-8 bg-lameduse-primary"></span>
                    <span className="block h-0.5 w-8 bg-lameduse-primary"></span>
                </div>

                <div className={isNavOpen ? "top-0 left-0 absolute h-[100vh] w-full z-50 flex flex-col bg-white" : "hidden"}>
                    <div
                        className="absolute top-0 right-0 px-8 py-8"
                        onClick={() => setIsNavOpen(false)}
                    >
                        <svg
                            className="h-8 w-8 text-lameduse-primary"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </div>
                    <ul className="flex flex-col items-center justify-between space-y-3 min-h-[250px] w-full min-w-0 px-8">
                        {props.NavItems.map((item, key) => {
                            switch (item.type) {
                                case "link":
                                    return <NavLink key={key} config={item} wrapClassName={wrapClassName} view="mobile"/>;
                                case "dropdown":
                                    return <NavItemDropdown key={key} config={item} wrapClassName={wrapClassName} />;
                                case "logo":
                                    return item.allowed_display.includes("mobile") && <NavItemLogo key={key} config={item} wrapClassName={wrapClassName} />;
                                case "custom":
                                    return <NavItemCustom key={key} config={item} wrapClassName={wrapClassName} />;
                            }
                        })
                        }
                    </ul>
                </div>
            </section>
            {/* Desktop center Navbar */}
            <div className="hidden lg:flex flex-row items-center justify-center min-w-[max-content] mx-4 overflow-visible shrink-0">
                {props.NavItems.filter((v) => v.position == "center").map((item, key) => {
                    switch (item.type) {
                        case "link":
                            return <NavLink key={key} config={item} wrapClassName={wrapClassName} view="desktop" />;
                        case "dropdown":
                            return <NavItemDropdown key={key} config={item} wrapClassName={wrapClassName} />;
                        case "logo":
                            return item.allowed_display.includes("desktop") && <NavItemLogo key={key} config={item} wrapClassName={wrapClassName} />;
                        case "custom":
                            return <NavItemCustom key={key} config={item} wrapClassName={wrapClassName} />;
                    }
                })
                }
            </div>
            {/* Desktop end Navbar */}
            <div className="hidden lg:flex flex-row-reverse items-center pr-9 min-w-0 flex-1 justify-start overflow-visible">
                {props.NavItems.filter((v) => v.position == "right").map((item, key) => {
                    switch (item.type) {
                        case "link":
                            return <NavLink key={key} config={item} wrapClassName={wrapClassName} view="desktop" />;
                        case "dropdown":
                            return <NavItemDropdown key={key} config={item} wrapClassName={wrapClassName} />;
                        case "logo":
                            return item.allowed_display.includes("desktop") && <NavItemLogo key={key} config={item} wrapClassName={wrapClassName} />;
                        case "custom":
                            return <NavItemCustom key={key} config={item} wrapClassName={wrapClassName} />;
                    }
                })
                }
            </div>
        </div>
    );
};

export default Navbar;