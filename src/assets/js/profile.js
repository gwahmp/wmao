
const profileName = document.getElementById("profileName");

const params = new URLSearchParams(window.location.search);
var userid;
if (params.has("u")) {
    userid = (params.get("u") || "").trim();
} else {

    userid = window.location.pathname
        .split("/")
        .filter(Boolean)
        .pop()
        ?.trim() || "";
}

if (!/^[a-z0-9]{10}$/.test(userid)) {

    profileName.textContent = "Profile Not Found";

    console.warn("Invalid User ID:", userid);

} else {
    console.log("user ID validated");
    var puSession = localStorage.getItem("pp-" + userid);
    if (puSession) {
        var sProfile = JSON.parse(puSession);

        profile = sProfile;

        loadHero(profile);

        startWaitForInteraction();
        // console.log(profile);
    } else {
        loadProfile(userid);
        console.log("no session");
    }

}


function finishProfileLoading() {
    const skeleton = document.getElementById("profileSkeleton");
    const profileArea = document.getElementById("profileArea");

    if (profileArea) {
        profileArea.classList.remove("hidden");
    }

    // Completely remove the skeleton from the DOM
    skeleton?.remove();
}


function switchBtmTab(activeTabId) {
    // Hide all tab panels
    document.querySelectorAll('.btm-tab-panel').forEach(panel => {
        panel.classList.add('hidden');
    });

    // Reset styles on all tab buttons
    document.querySelectorAll('.btm-tab-btn').forEach(btn => {
        btn.classList.remove('bg-white', 'text-blue-700', 'shadow');
        btn.classList.add('text-gray-700', 'hover:text-gray-900');
    });

    // Show the active tab panel
    document.getElementById(activeTabId + '-content').classList.remove('hidden');

    // Apply active styles to clicked button
    const activeBtn = document.getElementById(activeTabId + '-btn');
    activeBtn.classList.add('bg-white', 'text-blue-700', 'shadow');
    activeBtn.classList.remove('text-gray-700', 'hover:text-gray-900');
}



async function loadProfile(userid) {

    // fetch API here

    fetch(`https://api.wikimint.com/profile?u=${userid}`).then(res => res.json())

        .then(data => {
            console.log("data fetched");

            if (!data.success) {

                document.getElementById("profileName").textContent = "Profile Not Found";

                return;

            }


            profile = data.profile;

            sessionStorage.setItem("pp-" + userid, JSON.stringify(profile));

            console.log("Rendering profile");

            loadHero(profile);

            startWaitForInteraction();

            console.log(profile);
            console.log(profile.userid);



        });


}

function loadHero(profile) {
    console.log(profile);

    document.title = profile.name + " | Wikimint profile" || "Wikimint Profile for Free Personal Branding";

    const pageDescription = profile.headline || "View public profile on Wikimint.";

    let metaDescription = document.querySelector('meta[name="description"]');

    if (!metaDescription) {
        metaDescription = document.createElement("meta");
        metaDescription.name = "description";
        document.head.appendChild(metaDescription);
    }

    metaDescription.setAttribute("content", pageDescription);

    var qrcode = new QRCode("qrcode", {
        text: "https://wikimint.com/u/" + profile.userid,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });


    document.getElementById("uname").textContent = profile.userid;
    document.querySelector('.lph')?.remove();

    document.getElementById("profileArea").classList.remove("hidden");
    document.querySelectorAll(".pname").forEach(el => { el.textContent = profile.name; });



    document.getElementById("description").textContent =
        profile.description || "Not Available";

    document.getElementById("pub_chat").innerHTML = profile.pubchat ? '<a href="' + profile.pubchat + '" target="_blank" rel="noopener noreferrer">' + profile.pubchat.replace(/^https?:\/\//i, "") + '</a>' : "Not Available";


    document.getElementById("pub_phone").innerHTML = profile.pubphone ? '<a href="tel:' + profile.pubphone + '" target="_blank" rel="noopener noreferrer">' + profile.pubphone + '</a>' : "Not Available";

    document.getElementById("pub_email").textContent =
        profile.pubemail || "Not Available";

    document.getElementById("pub_email").innerHTML = profile.pubemail ? '<a href="mailto:' + profile.pubemail + '" target="_blank" rel="noopener noreferrer">' + profile.pubemail + '</a>' : "Not Available";

    document.getElementById("pubupiname").textContent =
        profile.pubupipayeename || " this user";

    document.getElementById("upi-id-text").textContent =
        profile.pubupiid || "Not Available";

    document.querySelectorAll(".headline").forEach(el => {
        el.textContent = profile.headline || "Headline Not Available";
    });

    document.getElementById("cat").textContent =
        profile.profile_category
            ? profile.profile_category
                .replace(/-/g, " ")
                .replace(/\b\w/g, c => c.toUpperCase())
            : "Not Available";

    document.getElementById("views").textContent =
        profile.profile_views || "0";

    /*document.getElementById("skills").textContent =   profile.skills || "Not updated";*/

    const skills = profile.skills
        ? profile.skills.split(",").map(skill => skill.trim()).filter(Boolean)
        : [];

    document.getElementById("skills").innerHTML = skills.length
        ? skills.map(skill => `<span>${skill}</span>`).join("")
        : '<span>Not Available</span>';

    /*document.getElementById("services").textContent =   profile.services || "Not updated";*/

    const services = profile.services
        ? profile.services.split(",").map(service => service.trim()).filter(Boolean)
        : [];

    document.getElementById("services").innerHTML = services.length
        ? services.map(service => `<span>${service}</span>`).join("")
        : '<span>Not Available</span>';

    document.getElementById("location").textContent =
        (profile.location || "Not Available") +
        ", " +
        (profile.country || "Not Available");

    /* if(profile.photo)
     {
         document.getElementById("profilePhoto").src =
             profile.photo;
     }*/

    document.querySelector("#created_at").textContent =
        profile.created_at
            ? new Date(profile.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long"
            })
            : "";


    const socialContainer =
        document.getElementById("socialLinks");

    socialContainer.innerHTML = "";

    const socials = [

        {
            name: "Facebook",
            url: profile.facebook,
            icon: "facebook",
            color: "facebook"

        },

        {
            name: "GitHub",
            url: profile.github,
            icon: "github",
            color: "gray-600"

        },

        {
            name: "LinkedIn",
            url: profile.linkedin,
            icon: "linkedin",
            color: "linkedin"
        },
        {
            name: "YouTube",
            url: profile.youtube,
            icon: "youtube",
            color: "youtube"

        },

        {
            name: "Twitter",
            url: profile.twitter,
            icon: "x",
            color: "twitter"

        }

    ];

    const activeSocials =
        socials.filter(s => s.url);

    if (activeSocials.length > 0) {

        const list =
            document.createElement("div");

        list.className =
            "flex gap-6 mb-4";

        socialContainer.appendChild(list);

        activeSocials.forEach(social => {

            const a =
                document.createElement("a");

            a.href =
                social.url;

            a.target =
                "_blank";

            a.rel =
                "nofollow noopener noreferrer";

            a.title = `${social.name}`;

            a.innerHTML =
                `
      
        <svg width="30" height="30" class="text-${social.color}">
                <use href="/assets/icons/com.svg#${social.icon}"></use>
              </svg>
        `;

            list.appendChild(a);

        });

        socialContainer.classList.remove("hidden");

    }
    else {

        socialContainer.classList.add("hidden");

    }

    if (profile.website) {

        document.getElementById("website").textContent = profile.website
            .replace(/^https?:\/\//i, "")
            .split("/")[0];;

        document.getElementById("websiteLink").href = profile.website;

        document
            .getElementById("websiteContainer")
            .classList
            .remove("hidden");

    }



    const rlcontainer =
        document.getElementById("recommendedLinks");

    rlcontainer.innerHTML = "";

    if (profile.recommended_links.length > 0) {

        const rlH2 =
            document.createElement("h2");

        rlH2.textContent =
            "Recommended Links";

        rlcontainer.appendChild(rlH2);

        const rlOl =
            document.createElement("ol");

        rlOl.className =
            "list-decimal list-inside space-y-2";

        rlcontainer.appendChild(rlOl);

        profile.recommended_links.forEach(link => {

            const li =
                document.createElement("li");

            const a =
                document.createElement("a");

            a.href =
                link.url;

            a.title =
                link.title;

            a.target =
                "_blank";

            a.rel =
                "nofollow noopener noreferrer";

            a.textContent =
                link.title;

            a.className =
                "text-blue-600 hover:underline";

            li.appendChild(a);

            rlOl.appendChild(li);

        });

        rlcontainer.classList.remove("hidden");

    }
    else {

        rlcontainer.classList.add("hidden");

    }



    const description = profile.description || "Not Available";

    const descEl = document.getElementById("description");
    const btn = document.getElementById("showMoreBtn");

    const maxChars = 275;

    if (description.length <= maxChars) {
        descEl.textContent = description;
    } else {
        descEl.textContent = description.substring(0, maxChars) + "...";
        btn.classList.remove("hidden");

        btn.addEventListener("click", () => {
            if (btn.textContent === "Show More") {
                descEl.textContent = description;
                btn.textContent = "Show Less";
                descEl.style.whiteSpace = "pre-line";
            } else {
                descEl.textContent = description.substring(0, maxChars) + "...";
                btn.textContent = "Show More";
                descEl.style.whiteSpace = "";
            }
        });
    }

    finishProfileLoading();


}


async function recordProfileView() {

    if (!profile?.userid) {

        console.log(profile.userid);

        return;

    }

    if (!hasUserInteracted()) {
        console.log("hasUserInteracted: " + hasUserInteracted());

        return;

    }

    const unique = await recordUniqueVisit({

        visitorid: getBrowserId(),

        targetid: profile.userid,

        type: VISIT_TYPES.PROFILE,

        duration: VISIT_DURATION.DAY

    });

    if (!unique) {
        console.log("unique " + unique);
        return;

    }



    try {



        const response = await fetch(

            "https://api.wikimint.com/profile/view",

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({
                    userid: member?.userid || "",
                    targetid: profile.userid
                })

            }

        );

        const result = await response.json();

        if (!result.success) {
            console.log("data fail");
            console.log(result);
            return;

        }

        console.log("data success");
        console.log(result);
        profile.profile_views =
            Number(profile.profile_views || 0) + 1;
        document.getElementById("views").textContent =
            profile.profile_views;

    }

    catch (err) {

        console.error(err);

    }

}

//QR STARTS



const upiId = profile.pubupiid;
const payeeName = profile.pubupipayeename || " this user";
const defaultNote = "Payment for order";
const userId = typeof profile !== 'undefined' ? profile.userid : "myprofile"; // fallback if profile object isn't global yet

if (upiId) { document.getElementById("pay").classList.remove("hidden"); }
// Helper function to render QR Code
function renderQrCode(amountVal = "") {
    let upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&cu=INR`;
    if (amountVal && !isNaN(amountVal) && Number(amountVal) > 0) {
        // Format to 2 decimal places
        const formattedAmount = Number(amountVal).toFixed(2);
        upiUri += `&am=${encodeURIComponent(formattedAmount)}`;
    }
    upiUri += `&tn=${encodeURIComponent(defaultNote)}`;

    const qrcodeContainer = document.getElementById("qrpay");
    qrcodeContainer.innerHTML = ""; // Clear old QR code

    new QRCode(qrcodeContainer, {
        text: upiUri,
        /* width: 160,
         height: 160,*/
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });


}

// Generate QR on button click with 2 decimal formatting validation
function generateDynamicQr() {
    const amountInput = document.getElementById("payment-amount");
    let val = amountInput.value;
    if (val) {
        val = parseFloat(val).toFixed(2);
        amountInput.value = val; // auto-correct input format to 2 decimals
    }
    document.getElementById("upiamount").textContent = val || "any amount";
    renderQrCode(val);
}

// Copy UPI ID to Clipboard & Trigger Toast
function copyUpiId() {
    navigator.clipboard.writeText(upiId).then(() => {
        // Trigger your custom reusable toast here
        // showToast("UPI ID copied to clipboard!");
        alert("UPI ID copied to clipboard!");
    }).catch(err => {
        console.error("Failed to copy UPI ID: ", err);
    });
}

// Share UPI Link
function shareUpiPage() {
    const amountInput = document.getElementById("payment-amount").value;
    let shareUrl = `https://wikimint.com/u/${encodeURIComponent(userId)}`;
    if (amountInput) {
        shareUrl += `&am=${encodeURIComponent(Number(amountInput).toFixed(2))}`;
    }
    shareUrl += `&tn=${encodeURIComponent(defaultNote)}#pay`;

    if (navigator.share) {
        navigator.share({
            title: 'Pay via UPI',
            text: 'Click the link to pay securely:',
            url: shareUrl,
        }).catch(err => console.log('Error sharing:', err));
    } else {
        navigator.clipboard.writeText(shareUrl).then(() => {
            showToast("Payment link copied to clipboard!");
        });
    }
}

// Initial load default QR code on page load
document.addEventListener("DOMContentLoaded", function () {
    renderQrCode();
});