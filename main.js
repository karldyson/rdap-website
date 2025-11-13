/*

 Licensed under the Apache License, Version 2.0 (the "License");
 you may not use this file except in compliance with the License.
 You may obtain a copy of the License at

     http://www.apache.org/licenses/LICENSE-2.0

 See the LICENSE file for the full text of the license.


Author: Karl Dyson
Copyright 2025 Karl Dyson. All rights reserved.

main.js deals with the various calls and population of the page with the details from the registry's rdap service

it'll bootstrap the registry base url from the iana data and has an array of registration domains operated by centralnic

it'd be nice to populate that programatically if centralnic (were to?) offer such a service (I can't find one?)

this is the result of some refactoring to make the code more structured, but it still needs work.

TODO:

* any output to the browser should be done in one function, with other functions returning data, probably
* probably tidier to have one function that goes to get json from an api which other things call rather than having two functions doing their own call and failure handling

*/
$(document).ready(function () {

	// hide the accordions, although the html should do that so users shouldn't ever see them empty
	$("#accordionStatusOuter,#accordionEventsOuter,#accordionNameserversOuter,#accordionSecureOuter").hide();

	// here we handle the form being submitted
	$("form").submit(function (event) {

		// preventDefault
		event.preventDefault();

		// grab the search string from the form
		var formData = {
			searchString: $("#searchString").val()
		};
		//console.log(formData);

		// set the domain variable
		var domain = formData.searchString;

		// correct the url in the address bar for history, back button, and bookmarking purposes
		window.history.replaceState(null, "", "?" + domain);

		// render the page
		doPage(domain);
	});

	// while someone is typing or pasting things into the search bar, validate and update the class
	// to help them know what's going on. Prevent the form submitting with rubbish in the form.
	//$("#searchString").keyup(function () {
	$("#searchString").on("change keyup paste input", function () {
		// convert it to lowercase. the css does this too, but the css is just what's displayed, not what's input
		$(this).val($(this).val().toLowerCase());

		// if the search box is empty, remove the validation classes and enable the submit button (html makes the form input required)
		if($(this).val() === "") {
			$(this).removeClass("is-valid").removeClass("is-invalid");
			$("#searchButton").prop("disabled", false);
			return;
		}

		// grab the current string for validation and manipulate the class as well as the submit button
		var string = $(this).val();
		var valid = string.match(/^[a-z0-9-]+\.[a-z]{2,}(\.[a-z]{2,3})?$/);
		$("#debug").html("[" + string + "] matches: [" + valid + "]");
		if(valid) {
			$(this).addClass("is-valid").removeClass("is-invalid");
			$("#searchButton").prop("disabled", false);
		} else {
			$(this).addClass("is-invalid").removeClass("is-valid");
			$("#searchButton").prop("disabled", true);
		}
	});

	// we do this after we initialise the on handler above so we can trigger the validation via the onChange handler
	// so we get the tick & validation despite the domain will only get used from the url if it's valid

	//did we get a domain in the url?
	var searchStringMatch = window.location.search.match(/\?([a-z0-9-]+\.[a-z]{2,}(\.[a-z]{2,3})?)$/);

	//console.log(searchStringMatch);

	// if we did, extract the domain and render the page
	if(searchStringMatch) {
		var domain = searchStringMatch[1];
		$("#searchString").val(domain).trigger("change");
		doPage(domain);
	} else {
		var ssm = window.location.search.match(/\?(.+)$/);
		if(ssm) {
			$("#searchString").val(ssm[1]).trigger("change");
		}
	}

});

function doPage(domain) {

	// update the window title
	$("title").html("Junesta RDAP Domain Lookup - " + domain);

	// hide the accordions before (re-) rendering the page
	$("#accordionEventsOuter,#accordionNameserversOuter,#accordionSecureOuter").hide();

	// empty the divs ready to be populated so we don't carry old contents over from the last search
	$("#status, #events, #secure, #nameservers, #timing, #debug").html("");

	// extract the tld
	var domainSplit = domain.split(".");
	var tld = domainSplit[domainSplit.length - 1];

	//console.log('tld: ' + tld);

	// put a spinner in the search button while we do the ajax calls and render the page
	$("#searchButton").html('<span class="spinner-border spinner-border-sm" aria-hidden="true"></span>&nbsp;<span class="spinner-grow spinner-grow-sm" aria-hidden="true"></span>&nbsp;<span role="status">Loading...</span>');

	// global ajex setup
	$.ajaxSetup({
		timeout: 5000
	});

	// we need to work out if the domain is actually centralnic so we can go direct to their rdap server because these domains aren't recognised in
	// the IANA bootstrap service; hope to find a way to populate this array programatically but for the moment this was built from
	// https://www.centralnicdomains.com/domains
	// if the domain is actually a centralnic domain, set the variables and call the registry RDAP service
	const centralnicDomains = ["ae.org", "br.com", "cn.com", "co.com", "co.nl", "co.no", "com.de", "com.se", "de.com", "eu.com", "gb.net", "gr.com", "hu.net", "in.net", "jp.net", "jpn.com", "mex.com", "ru.com", "sa.com", "se.net", "uk.com", "uk.net", "us.com", "us.org", "za.com", "za.bz"];
	var centralnicTest = domain.match(/^[^\.]+?\.([^\.]{2,3}?\.[^\.]{2,3}?)$/);
	if(centralnicTest && centralnicDomains.includes(centralnicTest[1])) {
		//console.log("this appears to be centralnic");
		tld = centralnicTest[1];
		tldBaseUrl = "https://rdap.centralnic.com/" + tld + "/";
		var registryUrl = tldBaseUrl + "domain/" + domain;
		//console.log('registryUrl is ' + registryUrl);
		doRegistryCall(registryUrl);
	} else {
		// else, bootstrap the registry RDAP URL from IANA...
		bootstrapFromIana(domain, tld);
	}
}

// extractTldBaseUrl passed the tld the the json from the IANA server and will
// extract the relevant registry RDAP base URL and return it
function extractTldBaseUrl (tld, data) {
	for(var item in data) {
		var tlds = data[item][0];
		if(tlds.includes(tld)) {
			var url = data[item][1][0];
			return url;
		}
	}
}

// resetSearchButton returns the text in the search button after the page has loaded
// it has a small delay in doing so, so that the button doesn't come and go too quick
// the delay doesn't slow the rendering of the page
function resetSearchButton () {
	setTimeout(() => { $("#searchButton").html("Perform Search"); }, 1000);
}

// doRegistryCall function takes a single parameter: the registry RDAP URL (including the domain)
// it in turn calls the doPage to render the page with the relevant data
function doRegistryCall (registryUrl) {
	var regStartTime = performance.now();

	// fetch rdap data
	// we should make one generic function that does the ajax calls
	$.getJSON(registryUrl, function (data) {
		//console.log(data);

		// work out how long the API call took
		var regEndTime = performance.now();
		var regApiTime = (regEndTime - regStartTime).toFixed(2);
		//console.log('registry api took: ' + regApiTime);

		// and put the time in the relevant div. we append here incase the IANA call, which does the same thing, sets the html
		$("#timing").append("Registry RDAP API call took " + regApiTime + "ms<br/>");

		// handle the statuses by putting them in the status div as an unordered list
		$("#status").html("<ul>");
		for(var status in data.status) {
			$("#status").find("ul").append("<li>" + data.status[status] + "</li>");
		}
		// and show the accordion
		$("#accordionStatusOuter").show();

		// handle the events by putting them in the events div as an unordered list
		$("#events").html("<ul>");
		for(var event in data.events) {
			$("#events").find("ul").append("<li>" + data.events[event].eventAction + ": " + data.events[event].eventDate + "</li>");
		}
		// and show the accordion
		$("#accordionEventsOuter").show();

		// work out if the domain is signed
		var signed = "";
		if(data.secureDNS.delegationSigned) {
			// if it is, sort the ds records by ascending keytag order and output the details to the secure div
			// also update the button/heading with the count of DS records
			dsRecords = data.secureDNS.dsData;
			$("#accordionSecureOuter").find("button").html('DS Records&nbsp;<span style="justify-self:right; display:block; text-align:right;" class="badge text-bg-primary rounded-pill">' + dsRecords.length + "</span>");
			$("#secure").html("<ol>");
			dsRecords.sort((a, b) => a.keyTag - b.keyTag)
			for(var i in dsRecords) {
				var ds = dsRecords[i];
				$("#secure").find("ol").append("<li><ul><li>Keytag: " + ds.keyTag + "</li><li>Algorithm: " + ds.algorithm + "</li><li>Digest Type: " + ds.digestType + "</li><li>Digest: " + ds.digest + "</li></ul></li>");
			}
		} else {
			// ...and if it's not signed, update the button and empty the secure div
			$("#secure").html("");
			//$("#collapseSecure").removeClass('show');
			$("#accordionSecureOuter").find("button").html('DS Records - NOT Signed').show();
		}
		// and then show the accordion
		$("#accordionSecureOuter").show();

		// handle the nameservers outputting them and any IP addresses the registry has for them as an ordered list of unordered lists
		$("#accordionNameserversOuter").find("button").html('Nameservers&nbsp;<span style="justify-self:right; display:block; text-align:right;" class="badge text-bg-primary rounded-pill">' + data.nameservers.length + "</span>");
		$("#nameservers").html('<ul id="nsdetails">');
		for(var i in data.nameservers) {
			var ns = data.nameservers[i];
			//console.log(ns);

			// init some variables and arrays for looping round the ip addresses building output strings
			var ip4 = [];
			var l4 = 0;
			var ip6 = [];
			var l6 = 0;

			// if this nameserver has any ip addresses...
			if(ns.ipAddresses) {
				// ...loop through the ip addresses within the ip4 family
				if(ns.ipAddresses.v4.length > 0) {
					for(var i in ns.ipAddresses.v4) {
						ip4[l4++] = ns.ipAddresses.v4[i];
					}
				}
				// ...loop through the ip addresses within the ip6 family
				if(ns.ipAddresses.v6.length > 0) {
					for(var i in ns.ipAddresses.v6) {
						ip6[l6++] = ns.ipAddresses.v6[i];
					}
				}

				// ...and output the ip addresses; one unordered list, with a comma separated list per family
				$("#nsdetails").append("<li>" + ns.ldhName + "<ul><li>" + ip4.join(", ") + "</li><li>" + ip6.join(", ") + "</li></ul></li>");
			} else {
				// if there are no ip addresses, just output the nameserver name
				$("#nsdetails").append("<li>" + ns.ldhName + "</li>");
			}
		}
		// and show the accordion
		$("#accordionNameserversOuter").show();

		// that's the bottom of the page, so reset the search button
		resetSearchButton();

	// we need to handle the ajax call failing for some reason. so we will output some debug to the status div
	// if the call to the registry's rdap service failed
	}).fail(function(request, status, error) {
		$("#status").html("<pre>An error occurred talking to the registry's RDAP service\n\nURL: " + registryUrl + "\nResponse: " + request.status + "\nStatus: " + status + "\nError: " + error + "</pre>");

		// ...and show the status accordion...
		$("#accordionStatusOuter").show();

		// ...and reset the search button
		resetSearchButton();
	});
}

// bootstrapFromIana takes two parameters, the domain and the tld
function bootstrapFromIana (domain, tld) {

	// grab the start time
	var ianaStartTime = performance.now();
	//console.log('startTime: ' + ianaStartTime);

	// make the api call
	$.getJSON("https://data.iana.org/rdap/dns.json", function (data) {
		//console.log(data);

		// how long did it take
		var ianaEndTime = performance.now();
		var ianaApiTime = (ianaEndTime - ianaStartTime).toFixed(2);
		//console.log('iana api took: ' + ianaApiTime);

		// and set the html in the timing div. this will always be before the registry api call
		$("#timing").html("IANA RDAP Bootstrap API call took " + ianaApiTime + "ms<br/>");

		// call the function to get the registry base url for the tld from the iana data
		var tldBaseUrl = extractTldBaseUrl(tld, data.services);

		//console.log('tldBaseUrl is ' + tldBaseUrl);

		// if there's no base url for that tld, put an error message in the status div
		if(!tldBaseUrl) {
			$("#status").html("There doesn't appear to be an RDAP service for the <code>" + tld.toUpperCase() + "</code> TLD");

			fetchFromWhois(domain);

			// ...show the status accordion
			$("#accordionStatusOuter").show();

			// ...reset the search button
			resetSearchButton();

			// ...and return false to prevent further processing
			return false;
		}

		// otherwise, prep the registry full url
		var registryUrl = tldBaseUrl + "domain/" + domain;
		//console.log('registryUrl is ' + registryUrl);

		// ...and call the registry's rdap api
		doRegistryCall(registryUrl);

	// we need to handle the ajax call failing for some reason. so we will output some debug to the status div
	// if the call to the iana bootstrap service failed
	}).fail(function(request, status, error) {
		$("#status").html("<pre>An error occurred talking to IANA to bootstrap\n\nResponse: " + request.status + "\nStatus: " + status + "\nError: " + error + "</pre>");

		// ...and show the status accordion
		$("#accordionStatusOuter").show();

		// ...and reset the search button
		resetSearchButton();
	});
}

function fetchFromWhois (domain) {
	var startTime = performance.now();
	$.getJSON("whois.cgi?domain=" + domain, function (data) {
		var endTime = performance.now();
		if(data.error) {
			$("#status").append("<br/>...and an error occured trying to fall back to whois");
		} else {
			if(data.whois.terse) {
				$("#status").append("<pre>\n\nThis is what we got from whois...\n" + data.whois.terse + "</pre>");
			}
			if(data.whois.timing) {
				$("#timing").append("Whois Lookup took " + (100 * data.whois.timing).toFixed(2) + "ms<br/>");
				$("#timing").append("Whois API call took " + (endTime - startTime).toFixed(2) + "ms<br/>");
			}
		}
	});
}

// vim: ts=4
