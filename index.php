<?php
/*

 Licensed under the Apache License, Version 2.0 (the "License");
 you may not use this file except in compliance with the License.
 You may obtain a copy of the License at

     http://www.apache.org/licenses/LICENSE-2.0

 See the LICENSE file for the full text of the license.


Author: Karl Dyson
Copyright 2025 Karl Dyson. All rights reserved.

*/

?>
<!DOCTYPE html>
<html lang="en">
<head>
	<title>Junesta RDAP Domain Lookup</title>
<style>
body {
	font-family: Tahoma, Verdana, Monaco, sans-serif;
}
.pre {
	/* display: block; */
	unicode-bidi: embed;
	font-family: monospace;
	white-space: pre;
}
#events > ul, #status > ul {
	text-transform: capitalize;
}
#nsdetails {
	text-transform: lowercase;
}
#copyright, #timing, #debug {
	font-size: 50%;
	color: grey;
}
#debug {
	display: none;
}
.signed {
	color: green;
}
.unsigned {
	color: red;
}
.unsigned, .signed {
	text-transform: uppercase;
}
#searchString {
	text-transform: lowercase;
}
</style>
<script src="https://ajax.googleapis.com/ajax/libs/jquery/2.1.0/jquery.min.js"></script>
<script src="main.js"></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
</head>
<body>
<div class="container">
	<div>
		<h1>Domain RDAP Lookup</h1>
	</div>
	<div>
		<!--<form action="" id="rdapForm" class="row row-cols-lg-auto g-3 align-items-center">-->
		<form action="" id="rdapForm" class="g-3">
			<div class="form-floating row">
				<input type="text" id="searchString" class="form-control" placeholder="Enter search here" required autofocus title="Enter a valid domain name..." inputmode="url">
				<label for="searchString">Domain to search for...</label>
			</div>
			<div class="row">
				<button id="searchButton" type="submit" class="btn btn-primary">Perform Search</button>
			</div>
		</form>
	</div>

	<p/>

	<div class="accordion accordion-flush" id="accordionOuter">

		<!-- Status Accordion -->
		<div id="accordionStatusOuter" class="accordion-item" style="display: none;">
			<h2 class="accordion-header">
				<button class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#collapseStatus" aria-expanded="true" aria-controls="collapseStatus">
					Status
				</button>
			</h2>
			<!--<div id="collapseStatus" class="accordion-collapse collapse" data-bs-parent="#accordionOuter">-->
			<div id="collapseStatus" class="accordion-collapse collapse show">
				<div id="status" class="accordion-body">
				</div>
			</div>
		</div>

		<!-- Events Accordion -->
		<div id="accordionEventsOuter" class="accordion-item" style="display: none;">
			<h2 class="accordion-header">
				<button class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#collapseEvents" aria-expanded="true" aria-controls="collapseEvents">
					Events
				</button>
			</h2>
			<div id="collapseEvents" class="accordion-collapse collapse show">
				<div id="events" class="accordion-body">
				</div>
			</div>
		</div>

		<!-- DNSSEC Accordion -->
		<div id="accordionSecureOuter" class="accordion-item" style="display: none;">
			<h2 class="accordion-header">
				<button class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#collapseSecure" aria-expanded="true" aria-controls="collapseSecure">
					DS Records
				</button>
			</h2>
			<div id="collapseSecure" class="accordion-collapse collapse show">
				<div id="secure" class="accordion-body">
				</div>
			</div>
		</div>

		<!-- Nameservers Accordion -->
		<div id="accordionNameserversOuter" class="accordion-item" style="display: none;">
			<h2 class="accordion-header">
				<button class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#collapseNameservers" aria-expanded="true" aria-controls="collapseNameservers">
					Nameservers
				</button>
			</h2>
			<div id="collapseNameservers" class="accordion-collapse collapse show">
				<div id="nameservers" class="accordion-body">
				</div>
			</div>
		</div>

	</div>

	<p/>

	<div id="timing"></div>
	<div id="debug" style="display: none;"></div>
	<div id="copyright">
		Copyright &copy; Karl Dyson 2025. All rights reserved.
	</div>
	<p/>
</div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
</body>
</html>
